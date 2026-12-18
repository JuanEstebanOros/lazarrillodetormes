import { contact as defaultContact } from "@/lib/site-data";
import { getSection, pick } from "@/lib/content";
import { toWhatsappUrl } from "@/lib/whatsapp";
import WhatsappFloatingLink from "./WhatsappFloatingLink";

export default async function WhatsappFloatingButton() {
  const content = await getSection("contacto");
  const telefono = pick(content, "contacto_telefono", defaultContact.telefono);
  const whatsappUrl = toWhatsappUrl(telefono, "Hola, quiero información sobre el colegio");

  return <WhatsappFloatingLink href={whatsappUrl} />;
}
