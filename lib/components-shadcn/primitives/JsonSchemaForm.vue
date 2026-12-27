<template>
  <div class="space-y-3">
    <p v-if="!fields.length" class="text-xs text-muted-foreground">
      No fields declared for this schema.
    </p>
    <div v-for="field in fields" :key="field.name" class="space-y-1">
      <!-- Secret fields delegate to the caller via the scoped slot.
           Caller owns the input shape (typically SecretPicker). -->
      <slot
        v-if="field.isSecret"
        name="secret-field"
        :field-name="field.name"
        :field-schema="field.schema"
        :value="secretRefValue(field.name)"
        :on-change="(v: string | null) => setSecretRef(field.name, v)"
      >
        <!-- Fallback when the consumer didn't fill the slot: render a
             plain text input so the form still works (degraded). -->
        <Label :for="idFor(field)">
          {{ titleFor(field) }}
          <span v-if="field.required" class="text-error">*</span>
        </Label>
        <Input
          :id="idFor(field)"
          type="password"
          :model-value="secretRefValue(field.name) ?? ''"
          :placeholder="field.name"
          @update:model-value="
            (v: string | number) => setSecretRef(field.name, String(v) || null)
          "
        />
        <SchemaLimitNote
          :schema="field.schema"
          :value="secretRefValue(field.name) ?? ''"
        />
      </slot>

      <template v-else>
        <Label :id="`${idFor(field)}-label`" :for="idFor(field)">
          {{ titleFor(field) }}
          <span v-if="field.required" class="text-error">*</span>
        </Label>

        <!-- every option in full, one per line -->
        <div
          v-if="optionsOf(field).length && field.format === 'options'"
          :id="idFor(field)"
          class="space-y-1.5"
          :role="field.type === 'array' ? 'group' : 'radiogroup'"
          :aria-labelledby="`${idFor(field)}-label`"
          :aria-describedby="errorId(field)"
        >
          <label
            v-for="opt in optionsOf(field)"
            :key="opt"
            class="flex items-start gap-2 text-sm [overflow-wrap:anywhere]"
          >
            <input
              :type="field.type === 'array' ? 'checkbox' : 'radio'"
              :name="idFor(field)"
              class="mt-0.5 shrink-0"
              :checked="isPicked(field, opt)"
              @change="pick(field, opt)"
            />
            {{ opt }}
          </label>
        </div>

        <!-- enum: select -->
        <select
          v-else-if="field.enum && field.enum.length"
          :aria-invalid="!!errors?.[field.name] || undefined"
          :aria-describedby="errorId(field)"
          :id="idFor(field)"
          class="w-full border rounded-md px-3 py-2 bg-background text-sm"
          :value="configValue(field.name) ?? ''"
          @change="
            (e) =>
              setConfig(
                field.name,
                (e.target as HTMLSelectElement).value || undefined
              )
          "
        >
          <option value="" :disabled="field.required">
            {{ field.placeholder ?? "Select…" }}
          </option>
          <option v-for="opt in field.enum" :key="String(opt)" :value="opt">
            {{ opt }}
          </option>
        </select>

        <!-- boolean: checkbox -->
        <label
          v-else-if="field.type === 'boolean'"
          class="flex items-center gap-2"
        >
          <input
            :id="idFor(field)"
            type="checkbox"
            :checked="checkedValue(field)"
            @change="
              (e) =>
                setConfig(field.name, (e.target as HTMLInputElement).checked)
            "
          />
          <span class="text-sm text-muted-foreground">
            {{ field.description ?? "" }}
          </span>
        </label>

        <!-- number on a scale -->
        <div v-else-if="isSlider(field)" class="flex items-center gap-3">
          <Slider
            :id="idFor(field)"
            :model-value="numberValue(field.name)"
            :min="Number(field.schema.minimum)"
            :max="Number(field.schema.maximum)"
            :step="Number(field.schema.multipleOf ?? 1)"
            :disabled="disabled"
            :label="titleFor(field)"
            :value-text="sliderText(field)"
            @update:model-value="(v: number) => setConfig(field.name, v)"
          />
          <span
            aria-hidden="true"
            data-test="slider-value"
            class="shrink-0 text-right font-mono text-sm"
            :class="{
              'text-muted-foreground': numberValue(field.name) === null,
            }"
            >{{ sliderText(field) }}</span
          >
        </div>

        <!-- integer / number -->
        <Input
          v-else-if="field.type === 'integer' || field.type === 'number'"
          :id="idFor(field)"
          type="number"
          :step="
            field.schema.multipleOf ??
            (field.type === 'number' ? 'any' : undefined)
          "
          :aria-invalid="!!errors?.[field.name] || undefined"
          :aria-describedby="errorId(field)"
          :model-value="configValue(field.name) ?? ''"
          :placeholder="placeholderFor(field)"
          @update:model-value="
            (v: string | number) =>
              setConfig(field.name, toNumber(v, field.type))
          "
        />

        <MultiSelect
          v-else-if="field.type === 'array'"
          :model-value="listValue(field.name)"
          :options="itemsOf(field).enum ?? []"
          :allow-new="!itemsOf(field).enum"
          :max-length="itemsOf(field).maxLength"
          @update:model-value="(v: string[]) => setConfig(field.name, v)"
        />

        <Textarea
          v-else-if="field.format === 'long-text'"
          :id="idFor(field)"
          rows="4"
          :aria-invalid="!!errors?.[field.name] || undefined"
          :aria-describedby="errorId(field)"
          :model-value="configValue(field.name) ?? ''"
          :placeholder="placeholderFor(field)"
          @update:model-value="
            (v: string | number) => setConfig(field.name, String(v))
          "
        />

        <!-- string default -->
        <Input
          v-else
          :id="idFor(field)"
          :type="field.format === 'date' ? 'date' : 'text'"
          :aria-invalid="!!errors?.[field.name] || undefined"
          :aria-describedby="errorId(field)"
          :model-value="configValue(field.name) ?? ''"
          :placeholder="placeholderFor(field)"
          @update:model-value="
            (v: string | number) => setConfig(field.name, String(v))
          "
        />

        <SchemaLimitNote
          :schema="field.schema"
          :value="modelValue?.config?.[field.name]"
        />
        <p
          v-if="field.description && field.type !== 'boolean'"
          class="text-xs text-muted-foreground"
        >
          {{ field.description }}
        </p>
        <p
          v-if="errors?.[field.name]"
          :id="errorId(field)"
          class="text-xs text-error"
          data-test="field-error"
        >
          {{ errors[field.name] }}
        </p>
      </template>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { MultiSelect } from "../ui/multi-select";
import { Slider } from "../ui/slider";
import { Textarea } from "../ui/textarea";
import SchemaLimitNote from "./SchemaLimitNote.vue";

// JsonSchemaForm renders an editable form for a tiny subset of JSON Schema:
// only top-level `object` with `properties`. Each property may be:
//   - string (text input; with `enum` → select; with `format: password` →
//     password input; `date` → date input; `long-text` → text area)
//   - integer / number → number input; `format: slider`, with a minimum and a
//     maximum, → slider by `multipleOf`, unset until moved (`examples` says so)
//   - boolean → checkbox
//   - array of strings → multi-select
// A string or an array with a closed set takes `format: options` to show every
// choice in full, as radio buttons or check boxes.
//
// maxLength, minimum, maximum and maxItems are shown beside the field, in red
// once broken. Nothing typed is cut: the screen asks withinSchemaLimits before
// it sends.
//
// Secret fields (names listed in `secretFields`) are not stored inline in
// `value.config`; instead the form tracks `value.secretRefs[name]` (a secret
// name string). The form does NOT render a default control for them — the
// caller fills the `secret-field` scoped slot (typically with SecretPicker)
// so consumers stay decoupled from any specific secrets backend.
//
// Out of scope (intentionally): arrays of anything else, oneOf/anyOf, $ref, nested objects.
// When you need those, write a bespoke form — schema-driven beyond this
// depth becomes more confusing than helpful.

export interface JsonSchemaFormValue {
  config: Record<string, unknown>;
  secretRefs: Record<string, string>;
}

interface FieldDef {
  name: string;
  schema: Record<string, unknown>;
  type: string;
  required: boolean;
  isSecret: boolean;
  enum?: unknown[];
  description?: string;
  placeholder?: string;
  title?: string;
  format?: string;
}

const { n } = useI18n();

const props = defineProps<{
  /**
   * JSON Schema object with `type: "object"` and a `properties` map.
   * Other shapes are tolerated but produce an empty form.
   */
  schema: Record<string, unknown> | null | undefined;
  /**
   * Field names (top-level property keys) whose values come from a
   * secrets vault rather than being stored in `config`.
   */
  secretFields?: string[];
  modelValue: JsonSchemaFormValue;
  /** What is wrong with a field, by name; shown under it. */
  errors?: Record<string, string>;
  /** Start of the element ids, for a page with several forms. */
  idPrefix?: string;
  /** For the controls a disabled fieldset does not reach. */
  disabled?: boolean;
}>();

const emit = defineEmits<{
  (e: "update:modelValue", v: JsonSchemaFormValue): void;
}>();

const secretSet = computed(() => new Set(props.secretFields ?? []));

const fields = computed<FieldDef[]>(() => {
  const schema = props.schema;
  if (!schema || typeof schema !== "object") return [];
  const props_ = (
    schema as { properties?: Record<string, Record<string, unknown>> }
  ).properties;
  if (!props_) return [];
  const required = new Set(
    Array.isArray((schema as { required?: unknown[] }).required)
      ? ((schema as { required: unknown[] }).required as string[])
      : []
  );
  return Object.entries(props_).map(([name, fieldSchema]) => {
    const type = String(fieldSchema?.type ?? "string");
    return {
      name,
      schema: fieldSchema,
      type,
      required: required.has(name),
      isSecret: secretSet.value.has(name),
      enum: Array.isArray(fieldSchema?.enum)
        ? (fieldSchema.enum as unknown[])
        : undefined,
      description:
        typeof fieldSchema?.description === "string"
          ? (fieldSchema.description as string)
          : undefined,
      format:
        typeof fieldSchema?.format === "string"
          ? (fieldSchema.format as string)
          : undefined,
      title:
        typeof fieldSchema?.title === "string"
          ? (fieldSchema.title as string)
          : undefined,
      placeholder:
        typeof fieldSchema?.examples === "object" &&
        Array.isArray(fieldSchema.examples) &&
        fieldSchema.examples.length
          ? String(fieldSchema.examples[0])
          : undefined,
    };
  });
});

// Narrowed to what an Input can actually render. config is a free-form
// Record<string, unknown>; anything that is not a scalar has no input to show.
function configValue(name: string): string | number | undefined {
  const v = props.modelValue?.config?.[name];
  return typeof v === "string" || typeof v === "number" ? v : undefined;
}

function isSlider({ schema }: FieldDef): boolean {
  return (
    schema.format === "slider" &&
    typeof schema.minimum === "number" &&
    typeof schema.maximum === "number"
  );
}

function numberValue(name: string): number | null {
  const v = props.modelValue?.config?.[name];
  return typeof v === "number" ? v : null;
}

function sliderText(field: FieldDef): string {
  const v = numberValue(field.name);
  return v === null ? (field.placeholder ?? "Not set") : n(v);
}

function listValue(name: string): string[] {
  const v = props.modelValue?.config?.[name];
  return Array.isArray(v) ? v : [];
}

function idFor(field: FieldDef): string {
  return `${props.idPrefix ?? "jsf"}-${field.name}`;
}

function errorId(field: FieldDef): string | undefined {
  return props.errors?.[field.name] ? `${idFor(field)}-error` : undefined;
}

function optionsOf(field: FieldDef): string[] {
  const all = field.type === "array" ? itemsOf(field).enum : field.enum;
  return (all ?? []).map(String);
}

function isPicked(field: FieldDef, opt: string): boolean {
  return field.type === "array"
    ? listValue(field.name).includes(opt)
    : configValue(field.name) === opt;
}

function pick(field: FieldDef, opt: string) {
  if (field.type !== "array") return setConfig(field.name, opt);
  const picked = listValue(field.name);
  setConfig(
    field.name,
    picked.includes(opt) ? picked.filter((o) => o !== opt) : [...picked, opt]
  );
}

function itemsOf(field: FieldDef): { enum?: string[]; maxLength?: number } {
  return (field.schema.items as object | undefined) ?? {};
}

// configValue narrows to what an Input renders, which drops booleans. An unset
// field shows the schema default — what the backend applies when it is absent.
function checkedValue(field: FieldDef): boolean {
  const v = props.modelValue?.config?.[field.name];
  if (typeof v === "boolean") return v;
  return (field.schema as { default?: unknown })?.default === true;
}

function secretRefValue(name: string): string | null {
  return props.modelValue?.secretRefs?.[name] ?? null;
}

function setConfig(name: string, value: unknown) {
  const next: JsonSchemaFormValue = {
    config: { ...(props.modelValue?.config ?? {}), [name]: value },
    secretRefs: { ...(props.modelValue?.secretRefs ?? {}) },
  };
  emit("update:modelValue", next);
}

function setSecretRef(name: string, value: string | null) {
  const refs = { ...(props.modelValue?.secretRefs ?? {}) };
  if (value && value.length) {
    refs[name] = value;
  } else {
    delete refs[name];
  }
  emit("update:modelValue", {
    config: { ...(props.modelValue?.config ?? {}) },
    secretRefs: refs,
  });
}

function titleFor(field: FieldDef): string {
  return field.title ?? humanise(field.name);
}

function placeholderFor(field: FieldDef): string | undefined {
  if (field.placeholder) return field.placeholder;
  const dflt = (field.schema as { default?: unknown })?.default;
  return dflt !== undefined ? String(dflt) : undefined;
}

function humanise(name: string): string {
  return name.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function toNumber(v: string | number, type: string): number | null {
  if (v === "" || v === null || v === undefined) return null;
  const n = typeof v === "number" ? v : Number.parseFloat(v);
  if (Number.isNaN(n)) return null;
  if (type === "integer") return Math.trunc(n);
  return n;
}
</script>
