// The theme lives in <html data-theme>. A saved choice wins; otherwise it follows the device.
export const KEY = "offscript-theme";
export const DARK = "(prefers-color-scheme: dark)";

/** Runs in <head> before the first paint, so dark pages never flash light. */
export const themeScript = `(function(){var t;try{t=localStorage.getItem("${KEY}")}catch(e){}if(t!=="light"&&t!=="dark")t=matchMedia("${DARK}").matches?"dark":"light";document.documentElement.dataset.theme=t})()`;
