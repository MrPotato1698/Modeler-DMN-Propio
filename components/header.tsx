"use client";

import Image from "next/image";

export function Header() {
  return (
    <header className="border-b border-border bg-card">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Image
              src="/icon.webp"
              alt="IBÑ Logo"
              width={40}
              height={40}
              className="object-contain"
            />
            <div className="hidden sm:block h-8 w-px bg-border" />
            <div className="hidden sm:block">
              <h1 className="text-lg font-semibold text-foreground">
                DMN Rules Engine
              </h1>
              <p className="text-xs text-muted-foreground">
                Motor de Reglas de Negocio
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2 py-1 bg-primary/10 text-primary rounded-md font-medium">
              Sustituyendo Camunda 8
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
