import { flushPromises, mount } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createI18n } from "vue-i18n";
import axios from "axios";
import enUS from "../i18n/en-US";
import { useToast } from "../ui/toast/use-toast";
import BFileUploader from "./BFileUploader.vue";
import BImageUploader from "./BImageUploader.vue";
import BUploader from "./BUploader.vue";

vi.mock("axios", () => ({ default: vi.fn() }));

const i18n = createI18n({
  legacy: false,
  locale: "en-US",
  messages: { "en-US": enUS },
});

const frame = (body: object) =>
  `event:message\ndata:${JSON.stringify(body)}\n\n`;

// The server answers 200 and streams the outcome, so a failure arrives as an
// SSE frame (or as nothing at all), never as a rejected request.
function serverStreams(text: string) {
  vi.mocked(axios).mockImplementation((async (config: {
    onDownloadProgress: (e: unknown) => void;
  }) => {
    config.onDownloadProgress({ event: { target: { responseText: text } } });
    return { data: text };
  }) as never);
}

const ERROR_FRAME = frame({
  eventType: "ERROR",
  message: "virus scan rejected the file",
  progress: 100,
});
const TRUNCATED = frame({
  eventType: "INFO",
  message: "storing",
  progress: 40,
});

const { toasts } = useToast();
const titles = () => toasts.value.map((t) => `${t.title}|${t.description}`);

beforeEach(() => {
  toasts.value.splice(0);
  vi.mocked(axios).mockReset();
});

function pdf() {
  return new File(["%PDF"], "notes.pdf", { type: "application/pdf" });
}

describe("BFileUploader settles on what the stream said", () => {
  async function upload(text: string) {
    serverStreams(text);
    const w = mount(BFileUploader, {
      props: { postEndPoint: "/up", accept: "*/*" },
      global: { plugins: [i18n] },
    });
    w.findComponent({ name: "UploaderBase" }).vm.$emit("file-dropped", [pdf()]);
    await flushPromises();
    return w;
  }

  it("stops uploading and shows the reason after an ERROR event", async () => {
    const w = await upload(ERROR_FRAME);
    expect(w.emitted("uploaded")).toBeUndefined();
    expect(w.text()).toContain("virus scan rejected the file");
    expect((w.vm as unknown as { uploading: boolean }).uploading).toBe(false);
  });

  it("reports a stream that ends before progress 100", async () => {
    const w = await upload(TRUNCATED);
    expect((w.vm as unknown as { uploading: boolean }).uploading).toBe(false);
    expect(w.text()).toContain("ended before the server confirmed it");
  });
});

describe("BUploader settles on what the stream said", () => {
  const mountUploader = (props = {}) =>
    mount(BUploader, {
      props: { postEndPoint: "/up", ...props },
      global: { plugins: [i18n] },
    });

  function upload(text: string) {
    serverStreams(text);
    return drop();
  }

  async function drop(props = {}) {
    const w = mountUploader(props);
    await w
      .find(".b-uploader > div")
      .trigger("drop", { dataTransfer: { files: [pdf()] } });
    await flushPromises();
    return w;
  }

  it("does not toast success after an ERROR event", async () => {
    const w = await upload(ERROR_FRAME);
    expect(titles()).not.toContain("File uploaded successfully.|undefined");
    expect(titles().join()).toContain("virus scan rejected the file");
    expect(w.emitted("uploaded")).toBeUndefined();
  });

  it("does not toast success when the stream ends early", async () => {
    await upload(TRUNCATED);
    expect(titles().join()).not.toContain("File uploaded successfully.");
    expect(titles().join()).toContain("ended before the server confirmed it");
  });

  it("takes a plain JSON answer as the outcome", async () => {
    vi.mocked(axios).mockResolvedValue({
      data: '{"message":"stored"}',
      headers: { "content-type": "application/json; charset=utf-8" },
    } as never);
    const w = await drop();
    expect(titles().join()).toContain("File uploaded successfully.");
    expect(w.emitted("uploaded")).toHaveLength(1);
  });

  it("shows why the server refused the file", async () => {
    vi.mocked(axios).mockRejectedValue({
      message: "Request failed with status code 400",
      response: { data: '{"message":"only PNG images are accepted"}' },
    });
    const w = await drop({ imageMode: true, accept: "image/png" });
    await vi.waitFor(() =>
      expect(titles().join()).toContain("only PNG images are accepted")
    );
    expect(w.text()).toContain("only PNG images are accepted");
  });

  it("says the limit and the types beside a picture", async () => {
    const w = mountUploader({
      imageMode: true,
      accept: "image/png,image/jpeg,image/webp",
      maxFileSize: 5 * 1024 * 1024,
    });
    expect(w.text()).toContain("Max 25 MB • PNG, JPEG, WEBP");
    await w.get('[role="switch"]').trigger("click");
    expect(w.text()).toContain("Max 5 MB • PNG, JPEG, WEBP");
  });

  // office#865: the limit is the one of the picture sent, not of the photo.
  describe("a photo that is cropped", () => {
    const MB = 1024 * 1024;
    const photo = (size: number, type = "image/jpeg") => {
      const f = new File(["x"], "me.jpg", { type });
      Object.defineProperty(f, "size", { value: size });
      return f;
    };
    // sizes: what each try of the canvas weighs, the last one for the rest.
    async function crop(file: File, ...sizes: number[]) {
      vi.mocked(axios).mockResolvedValue({
        data: "{}",
        headers: { "content-type": "application/json" },
      } as never);
      const w = mount(BUploader, {
        props: {
          postEndPoint: "/up",
          imageMode: true,
          accept: "image/*",
          maxFileSize: 5 * MB,
        },
        global: {
          plugins: [i18n],
          stubs: {
            Cropper: {
              template: "<div />",
              setup: () => ({
                getResult: () => ({
                  canvas: {
                    toBlob: (cb: (b: Blob) => void) => {
                      const b = new Blob(["x"], { type: "image/jpeg" });
                      const size = sizes.length > 1 ? sizes.shift() : sizes[0];
                      // A File made of it must weigh the same.
                      cb(new Blob([new Uint8Array(size ?? 0)], b));
                    },
                    toDataURL: () => "data:image/jpeg;base64,",
                  },
                }),
              }),
            },
          },
        },
      });
      await w
        .find(".b-uploader > div")
        .trigger("drop", { dataTransfer: { files: [file] } });
      await vi.waitFor(() => {
        if (!w.find(".upload-btn").exists() && !toasts.value.length)
          throw new Error("neither opened nor refused");
      });
      if (w.find(".upload-btn").exists()) {
        await w.get(".upload-btn").trigger("click");
        await flushPromises();
      }
      return w;
    }
    const sent = () =>
      (
        vi.mocked(axios).mock.calls[0][0] as unknown as { data: FormData }
      ).data.get("file") as File;

    it("sends the crop of a 9 MB photo", async () => {
      const w = await crop(photo(9 * MB), 300_000);
      expect(w.emitted("uploaded")).toHaveLength(1);
      expect(sent().size).toBe(300_000);
    });

    it("makes a crop over the limit smaller", async () => {
      const w = await crop(photo(9 * MB), 6 * MB, 4 * MB, MB);
      expect(w.emitted("uploaded")).toHaveLength(1);
      expect(sent().size).toBe(MB);
    });

    it("refuses a crop that stays over the limit, and keeps it open", async () => {
      const w = await crop(photo(9 * MB), 6 * MB);
      expect(axios).not.toHaveBeenCalled();
      expect(titles().join()).toContain("File too large. Max 5 MB.");
      expect(w.find(".upload-btn").exists()).toBe(true);
    });

    it("refuses a file over 25 MB before opening it", async () => {
      const w = await crop(photo(25 * MB + 1), 300_000);
      expect(w.find(".upload-btn").exists()).toBe(false);
      expect(titles().join()).toContain("File too large. Max 25 MB.");
    });

    it("keeps the limit of a picture it cannot crop", async () => {
      const w = await crop(photo(9 * MB, "image/gif"), 300_000);
      expect(w.find(".upload-btn").exists()).toBe(false);
      expect(titles().join()).toContain("File too large. Max 5 MB.");
    });
  });
});

describe("BImageUploader keeps the dialog open on a server error", () => {
  it("shows the reason, emits no uploaded, and toasts no success", async () => {
    serverStreams(ERROR_FRAME);
    const w = mount(BImageUploader, {
      props: { getEndPoint: "/get", postEndPoint: "/up", accept: "image/*" },
      global: {
        plugins: [i18n],
        stubs: { Cropper: true, Dialog: true },
      },
    });
    const vm = w.vm as unknown as {
      uploadDialog: boolean;
      cropper: unknown;
      uploadError: string;
      handleUpload: () => Promise<void>;
    };
    vm.uploadDialog = true;
    vm.cropper = {
      getResult: () => ({
        canvas: {
          toBlob: (cb: (b: Blob) => void) => cb(new Blob(["x"])),
          toDataURL: () => "data:image/jpeg;base64,",
        },
      }),
    };
    await vm.handleUpload();
    await flushPromises();

    expect(vm.uploadDialog).toBe(true);
    expect(vm.uploadError).toBe("virus scan rejected the file");
    expect(w.emitted("uploaded")).toBeUndefined();
    expect(titles().join()).not.toContain("Success");
  });
});
