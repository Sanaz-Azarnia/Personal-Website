"use client";
import { useLanguageContext } from "@/contexts/LanguageContext";
import React from "react";

const translations = {
  fa: {
    made: "ساخته شده توسط",
    name: "ساناز آذرنیا",  
    reserve: "تمامی حقوق محفوظ است",
  },
  en: {
    made: "Made by",
    name: "Sanaz Azarnia",  
    reserve: "All rights reserved",
  },
};

export default function Footer(): React.ReactElement {
  const { locale } = useLanguageContext();
  const t = translations[locale];

  return (
    <footer
      style={{
        width: "100%",
        backgroundColor: "#0a0a0a",
        borderTop: "1px solid #1f1f1f",
        padding: "24px 0",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          color: "#a1a1aa",
          fontSize: "14px",
          letterSpacing: "0.4px",
        }}
      >
        <span>{t.made}</span>
        <span style={{ color: "#e4e4e7", fontWeight: 600 }}>
          {t.name}
        </span>
        <Dot />
        <span>{t.reserve}</span>
      </div>
    </footer>
  );
}

function Dot(): React.ReactElement {
  return (
    <span
      style={{
        width: "4px",
        height: "4px",
        borderRadius: "50%",
        backgroundColor: "#52525b",
        display: "inline-block",
      }}
    />
  );
}