import actions from "./actions";
import common from "./common";
import validation from "./validation";
import auth from "./auth";
import mfa from "./mfa";
import layout from "./layout";
import core from "./core";
import support from "./support";
import llm from "./llm";
import media from "./media";
import editor from "./editor";
import svgDesigner from "./svgDesigner";
import theme from "./theme";
import mathEditor from "./mathEditor";

/**
 * Shared SaaS i18n dictionary (en-US) for components-shadcn.
 *
 * Pure shell/admin namespaces — host apps merge their own per-module
 * messages on top.
 */
export default {
  actions,
  common,
  validation,
  auth,
  mfa,
  layout,
  core,
  support,
  llm,
  media,
  editor,
  svgDesigner,
  theme,
  mathEditor,
};
