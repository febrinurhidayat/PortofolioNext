import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Harus sama dengan breakpoint 900px di globals.css */
export const DESKTOP_QUERY = "(min-width: 901px)";

export { gsap, ScrollTrigger, useGSAP };