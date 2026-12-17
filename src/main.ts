import { mount } from "svelte";
import "./app.css";
import "./i18n";
import App from "./App.svelte";
import { initDb } from "./stores/db";

const app = mount(App, { target: document.getElementById("app")! });
initDb();

export default app;
