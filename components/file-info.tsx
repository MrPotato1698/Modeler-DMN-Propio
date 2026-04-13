"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, Code2, Database, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { DMNDefinition } from "@/lib/dmn-parser";

interface FileInfoProps {
  definition: DMNDefinition;
  fileName: string;
  onClose: () => void;
}

export function FileInfo({ definition, fileName, onClose }: FileInfoProps) {
  return (
    <Card className="bg-card">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <FileText className="w-5 h-5 text-primary" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-foreground">{fileName}</h3>
                <Badge variant="outline" className="text-xs">
                  DMN
                </Badge>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Code2 className="w-3 h-3" />
                  {definition.exporter} v{definition.exporterVersion}
                </span>
                <span className="flex items-center gap-1">
                  <Database className="w-3 h-3" />
                  {definition.decisionTables.length} tabla{definition.decisionTables.length !== 1 ? "s" : ""} de decisión
                </span>
                {definition.knowledgeSource && (
                  <Badge variant="secondary" className="text-xs">
                    {definition.knowledgeSource}
                  </Badge>
                )}
              </div>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="h-8 w-8 p-0"
          >
            <X className="w-4 h-4" />
            <span className="sr-only">Cerrar archivo</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
