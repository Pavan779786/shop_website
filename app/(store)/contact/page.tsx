import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact & Visit Our Store",
  description: "Visit or contact Yashwanth Dry Fruits and Spices in Tadipatri. Call, WhatsApp or get directions.",
};

export default async function ContactPage() {
  const settings = await getSettings();
  const whatsappText = encodeURIComponent(
    "Hello Yashwanth Dry Fruits and Spices! I have a question about your products.",
  );
  const whatsappHref = `https://wa.me/${settings.whatsapp}?text=${whatsappText}`;
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(settings.address)}&output=embed`;

  return (
    <>
      <section className="page-hero">
        <div className="container-lux">
          <span className="eyebrow">We Are Here to Help</span>
          <h1>Contact &amp; Visit Our Store</h1>
          <p>Call us, message us on WhatsApp or visit our shop in Tadipatri. We would love to serve you.</p>
        </div>
      </section>

      <section className="section">
        <div className="container-lux">
          <div className="visit-grid">
            <div className="visit-card">
              <h2 className="mb-5 font-playfair text-2xl text-cream">Get in Touch</h2>
              <div className="visit-row">
                <MapPin size={19} />
                <div>
                  <strong>Shop Address</strong>
                  <p>{settings.address}</p>
                </div>
              </div>
              <div className="visit-row">
                <Phone size={19} />
                <div>
                  <strong>Phone</strong>
                  <a href={`tel:${settings.phone.replace(/\s/g, "")}`}>{settings.phone}</a>
                </div>
              </div>
              <div className="visit-row">
                <MessageCircle size={19} />
                <div>
                  <strong>WhatsApp</strong>
                  <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                    +{settings.whatsapp}
                  </a>
                </div>
              </div>
              {settings.email ? (
                <div className="visit-row">
                  <Mail size={19} />
                  <div>
                    <strong>Email</strong>
                    <a href={`mailto:${settings.email}`}>{settings.email}</a>
                  </div>
                </div>
              ) : null}
              <div className="visit-row">
                <Clock size={19} />
                <div>
                  <strong>Opening Hours</strong>
                  <p>{settings.openingHours}</p>
                </div>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="btn btn-gold">
                  <MessageCircle size={16} /> Message on WhatsApp
                </a>
                <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="btn btn-outline">
                  <Phone size={15} /> Call Now
                </a>
              </div>
              <p className="mt-5 text-xs leading-6 text-ivory/45">
                WhatsApp opens in a new tab with a ready message. You can review and edit it before sending. A message
                is sent only when you press send in WhatsApp.
              </p>
            </div>

            <div className="visit-card p-0" style={{ padding: 0, overflow: "hidden" }}>
              <iframe
                title="Map to Yashwanth Dry Fruits and Spices"
                src={mapSrc}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                style={{ width: "100%", height: "100%", minHeight: "470px", border: 0 }}
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
