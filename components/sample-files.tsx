"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Download } from "lucide-react";

interface SampleFilesProps {
  onLoadSample: (url: string, name: string) => void;
}

const SAMPLE_FILES = [
  {
    name: "ejemplo1.dmn",
    title: "Decide Upgrade Eligibility",
    description: "Determina elegibilidad para upgrade basado en status, engagement score y estado de estudiante",
    url: "/samples/ejemplo1.dmn",
  },
  {
    name: "ejemplo2.dmn",
    title: "Decide on Upgrade (Complejo)",
    description: "Sistema completo con multiples tablas: engagement score calculado, verificacion de edad, y decision final",
    url: "/samples/ejemplo2.dmn",
  },
];

export function SampleFiles({ onLoadSample }: SampleFilesProps) {
  const handleLoad = async (url: string, name: string) => {
    try {
      const response = await fetch(url);
      const content = await response.text();
      onLoadSample(content, name);
    } catch (error) {
      console.error("Error loading sample file:", error);
    }
  };

  return (
    <Card className="mt-6 bg-card/50">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Archivos de ejemplo disponibles
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3 sm:grid-cols-2">
          {SAMPLE_FILES.map((file) => (
            <button
              key={file.name}
              onClick={() => handleLoad(file.url, file.name)}
              className="flex items-start gap-3 p-3 rounded-lg border border-border bg-card hover:bg-muted/50 hover:border-primary/30 transition-colors text-left"
            >
              <div className="p-2 rounded-md bg-primary/10 shrink-0">
                <FileText className="w-4 h-4 text-primary" />
              </div>
              <div className="min-w-0">
                <p className="font-medium text-sm text-foreground truncate">
                  {file.title}
                </p>
                <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                  {file.description}
                </p>
              </div>
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
