import React from "react";
import "./InfoPage.css";

const PAGE_CONTENT = {
  about: {
    title: "About Us",
    body: "We are focused on making online shopping simple, reliable, and accessible with a curated range of products for everyday needs.",
  },
  privacy: {
    title: "Privacy Policy",
    body: "We respect your privacy and use your information only to provide account access, order processing, customer support, and a better shopping experience.",
  },
  terms: {
    title: "Terms & Conditions",
    body: "By using this store, you agree to provide accurate account and order information, follow fair usage rules, and complete payments through supported methods.",
  },
  returns: {
    title: "Returns",
    body: "Return eligibility depends on product condition, delivery date, and category. Please contact support with your order details to start a return request.",
  },
};

export default function InfoPage({ type }) {
  const content = PAGE_CONTENT[type] || PAGE_CONTENT.about;

  return (
    <main className="info-page">
      <section className="info-panel">
        <h1>{content.title}</h1>
        <p>{content.body}</p>
      </section>
    </main>
  );
}
