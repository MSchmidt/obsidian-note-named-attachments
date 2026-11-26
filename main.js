"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => NoteAttachmentsPlugin
});
module.exports = __toCommonJS(main_exports);

// node_modules/monkey-around/dist/index.mjs
function around(obj, factories) {
  const removers = Object.keys(factories).map((key) => around1(obj, key, factories[key]));
  return removers.length === 1 ? removers[0] : function() {
    removers.forEach((r) => r());
  };
}
function around1(obj, method, createWrapper) {
  const inherited = obj[method], hadOwn = obj.hasOwnProperty(method), original = hadOwn ? inherited : function() {
    return Object.getPrototypeOf(obj)[method].apply(this, arguments);
  };
  let current = createWrapper(original);
  if (inherited)
    Object.setPrototypeOf(current, inherited);
  Object.setPrototypeOf(wrapper, current);
  obj[method] = wrapper;
  return remove;
  function wrapper(...args) {
    if (current === original && obj[method] === wrapper)
      remove();
    return current.apply(this, args);
  }
  function remove() {
    if (obj[method] === wrapper) {
      if (hadOwn)
        obj[method] = original;
      else
        delete obj[method];
    }
    if (current === original)
      return;
    current = original;
    Object.setPrototypeOf(wrapper, inherited || Function);
  }
}

// src/main.ts
var import_obsidian2 = require("obsidian");

// src/attachments.ts
var import_obsidian = require("obsidian");
var AttachmentResolver = class {
  constructor(vault) {
    this.vault = vault;
    this.creatingFolders = /* @__PURE__ */ new Map();
  }
  async resolve(name, extension, note) {
    const folder = (0, import_obsidian.normalizePath)(
      `${note.parent?.isRoot() ? "" : `${note.parent?.path ?? ""}/`}${note.basename}`
    );
    const actualFolder = await this.ensureFolder(folder);
    const basename = (0, import_obsidian.normalizePath)(name).split("/").pop().slice(0, 250);
    return this.vault.getAvailablePath(`${actualFolder}/${basename}`, extension);
  }
  async ensureFolder(path) {
    const key = path.toLowerCase();
    const pending = this.creatingFolders.get(key);
    if (pending) return pending;
    const existing = this.vault.getAbstractFileByPathInsensitive(path);
    if (existing instanceof import_obsidian.TFolder) return existing.path;
    if (existing) throw new Error(`Cannot create attachment folder: "${path}" is a file.`);
    const creating = this.createFolder(path);
    this.creatingFolders.set(key, creating);
    try {
      return await creating;
    } finally {
      this.creatingFolders.delete(key);
    }
  }
  async createFolder(path) {
    try {
      return (await this.vault.createFolder(path)).path;
    } catch (error) {
      const existing = this.vault.getAbstractFileByPathInsensitive(path);
      if (existing instanceof import_obsidian.TFolder) return existing.path;
      throw error;
    }
  }
};

// src/location-option.ts
var OPTION_VALUE = "note-named-attachments";
var OPTION_LABEL = "In a folder named after the current note";
var LocationOption = class {
  constructor(document2, isEnabled, onChange) {
    this.document = document2;
    this.isEnabled = isEnabled;
    this.onChange = onChange;
    this.dropdowns = /* @__PURE__ */ new Map();
  }
  refresh() {
    for (const [select, state] of this.dropdowns) {
      if (!select.isConnected) {
        select.removeEventListener("change", state.listener, true);
        this.dropdowns.delete(select);
      }
    }
    for (const select of this.document.querySelectorAll(
      ".mod-settings select"
    )) {
      const values = new Set(Array.from(select.options, (option) => option.value));
      if (!["root", "current", "folder", "subfolder"].every((value) => values.has(value))) {
        continue;
      }
      let state = this.dropdowns.get(select);
      if (!state) {
        const option = this.document.createElement("option");
        option.value = OPTION_VALUE;
        option.textContent = OPTION_LABEL;
        state = {
          nativeValue: select.value,
          option,
          listener: (event) => {
            const enabled = select.value === OPTION_VALUE;
            if (enabled) {
              event.stopImmediatePropagation();
              event.preventDefault();
            } else {
              const current = this.dropdowns.get(select);
              if (current) current.nativeValue = select.value;
            }
            this.onChange(enabled);
          }
        };
        this.dropdowns.set(select, state);
        select.append(option);
        select.addEventListener("change", state.listener, true);
      }
      if (this.isEnabled()) {
        if (select.value !== OPTION_VALUE) state.nativeValue = select.value;
        select.value = OPTION_VALUE;
      } else if (select.value === OPTION_VALUE) {
        select.value = state.nativeValue;
      }
    }
  }
  destroy() {
    for (const [select, state] of this.dropdowns) {
      select.removeEventListener("change", state.listener, true);
      if (select.value === OPTION_VALUE) select.value = state.nativeValue;
      state.option.remove();
    }
    this.dropdowns.clear();
  }
};

// src/main.ts
var NoteAttachmentsPlugin = class extends import_obsidian2.Plugin {
  constructor() {
    super(...arguments);
    this.settings = { enabled: false };
    this.saveQueue = Promise.resolve();
  }
  async onload() {
    const saved = await this.loadData();
    if (saved && typeof saved === "object" && "enabled" in saved) {
      this.settings.enabled = saved.enabled === true;
    }
    const vault = this.app.vault;
    if (typeof vault.getAvailablePathForAttachments !== "function" || typeof vault.getAvailablePath !== "function" || typeof vault.getAbstractFileByPathInsensitive !== "function") {
      new import_obsidian2.Notice("Note-named attachments: this Obsidian version is not supported.");
      throw new Error("Obsidian attachment resolver is unavailable.");
    }
    const plugin = this;
    const resolver = new AttachmentResolver(vault);
    this.register(
      around(vault, {
        getAvailablePathForAttachments: (original) => async function(name, extension, source) {
          const note = source ?? plugin.app.workspace.getActiveFile();
          if (!plugin.settings.enabled || !note || note.extension !== "md") {
            return original.call(this, name, extension, source);
          }
          try {
            return await resolver.resolve(name, extension, note);
          } catch (error) {
            console.error("Note-named attachments: could not resolve attachment path.", error);
            new import_obsidian2.Notice(
              `Attachment could not be saved: ${error instanceof Error ? error.message : String(error)}`
            );
            throw error;
          }
        }
      })
    );
    this.locationOption = new LocationOption(
      document,
      () => this.settings.enabled,
      (enabled) => this.setEnabled(enabled)
    );
    const observer = new MutationObserver(() => this.locationOption?.refresh());
    observer.observe(document.body, { childList: true, subtree: true });
    this.register(() => {
      observer.disconnect();
      this.locationOption?.destroy();
    });
    this.locationOption.refresh();
    this.addSettingTab(new NoteAttachmentsSettingTab(this.app, this));
  }
  setEnabled(enabled) {
    this.settings.enabled = enabled;
    this.locationOption?.refresh();
    const snapshot = { ...this.settings };
    this.saveQueue = this.saveQueue.then(() => this.saveData(snapshot)).catch((error) => {
      console.error("Note-named attachments: could not save settings.", error);
      new import_obsidian2.Notice("Note-named attachments: settings could not be saved. Try again.");
    });
  }
};
var NoteAttachmentsSettingTab = class extends import_obsidian2.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display() {
    this.containerEl.empty();
    new import_obsidian2.Setting(this.containerEl).setName("Use a folder named after the note").setDesc(
      "Also available under Files and links > Default location for new attachments. For Notes/Ideas.md, new attachments go in Notes/Ideas/. Any standard attachment-folder fields are ignored while this option is active. Existing attachments are not moved."
    ).addToggle(
      (toggle) => toggle.setValue(this.plugin.settings.enabled).onChange((enabled) => {
        this.plugin.setEnabled(enabled);
      })
    );
  }
};
