import { SiGithub, SiInstagram, SiGmail } from "react-icons/si";
import { FaLinkedinIn } from "react-icons/fa";

// navbar
export const navigation = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Skills", href: "#skills" },
  { label: "Certificates", href: "#certificates" },
];

// footer
export const socialLinks = [
  {
    label: "GitHub",
    href: "https://github.com/febrinurhidayat",
    icon: SiGithub,
  },
  {
    label: "Instagram",
    href: "https://instagram.com/_febrinh",
    icon: SiInstagram,
  },
  {
    label: "LinkedIn",
    href: "https://linkedin.com/in/febrinurhidayat",
    icon: FaLinkedinIn,
  },
  {
    label: "Email",
    href: "mailto:febrinurhidayat35364@gmail.com",
    icon: SiGmail,
  },
];
