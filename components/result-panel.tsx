"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, AlertCircle, ArrowRight } from "lucide-react";
import type { DMNDecisionTable } from "@/lib/dmn-parser";
import { formatEntryValue } from "@/lib/dmn-parser";
import { cn } from "@/lib/utils";

interface ResultPanelProps {
  table: DMNDecisionTable;
  matchingRules: number[];
  inputValues: Record<string, boolean | string | number | null>;
}

export function ResultPanel({
  table,
  matchingRules,
  inputValues,
}: ResultPanelProps) {
  const hasMatch = matchingRules.length > 0;

  return (
    <Card className={cn(
      "transition-colors",
      hasMatch ? "border-success/50 bg-success/5" : "border-destructive/50 bg-destructive/5"
    )}>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          {hasMatch ? (
            <CheckCircle2 className="w-5 h-5 text-success" />
          ) : (
            <AlertCircle className="w-5 h-5 text-destructive" />
          )}
          <CardTitle className="text-lg font-semibold">
            Resultado de la Evaluación
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        {hasMatch ? (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary" className="bg-success/20 text-success border-success/30">
                {matchingRules.length} {matchingRules.length === 1 ? "regla coincidente" : "reglas coincidentes"}
              </Badge>
              <Badge variant="outline">
                Regla{matchingRules.length > 1 ? "s" : ""}: {matchingRules.map(r => r + 1).join(", ")}
              </Badge>
              <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30">
                Hit Policy: {table.hitPolicy}
                {table.aggregation && ` (${table.aggregation})`}
              </Badge>
            </div>
            
            {table.hitPolicy === "FIRST" && matchingRules.length > 1 && (
              <p className="text-sm text-muted-foreground bg-muted/50 p-2 rounded">
                Con politica FIRST, solo se aplica la primera regla coincidente (Regla {matchingRules[0] + 1})
              </p>
            )}
            
            <div className="space-y-3">
              {matchingRules.map((ruleIndex) => {
                const rule = table.rules[ruleIndex];
                return (
                  <div
                    key={rule.id}
                    className="p-4 rounded-lg bg-card border border-border"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <Badge className="bg-primary">Regla {ruleIndex + 1}</Badge>
                    </div>
                    
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-2">
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                          Entradas evaluadas
                        </p>
                        <div className="space-y-1">
                          {table.inputs.map((input, idx) => (
                            <div key={input.id} className="flex items-center justify-between text-sm">
                              <span className="text-muted-foreground">{input.label}:</span>
                              <span className="font-medium">
                                {inputValues[input.name] === null
                                  ? "-"
                                  : inputValues[input.name] === true
                                  ? "Sí"
                                  : inputValues[input.name] === false
                                  ? "No"
                                  : String(inputValues[input.name])}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <ArrowRight className="w-4 h-4 text-success" />
                          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                            Resultado
                          </p>
                        </div>
                        <div className="space-y-1">
                          {table.outputs.map((output, idx) => {
                            const entry = rule.outputEntries[idx];
                            return (
                              <div key={output.id} className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">{output.label || output.name}:</span>
                                <span className="font-semibold text-success">
                                  {formatEntryValue(entry?.text || "", output.typeRef)}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="text-center py-4">
            <p className="text-destructive font-medium">
              No se encontró ninguna regla que coincida
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Verifica los valores de entrada seleccionados
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
