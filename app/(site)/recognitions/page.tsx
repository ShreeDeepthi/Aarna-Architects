import { redirect } from "next/navigation";

// The nav parent "Recognitions" has no page of its own; it opens Awards & Honours.
export default function Recognitions() {
  redirect("/recognitions/awards");
}
