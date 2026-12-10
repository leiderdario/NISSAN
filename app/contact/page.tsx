import { redirect } from "next/navigation";

// The contact form lives on the home page; old links to /contact still work.
export default function ContactPage() {
  redirect("/#contact");
}
