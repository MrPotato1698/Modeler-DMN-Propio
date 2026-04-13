"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, Minus, ArrowRight } from "lucide-react";
import type { DMNDecisionTable } from "@/lib/dmn-parser";
import { formatEntryValue } from "@/lib/dmn-parser";
import { cn } from "@/lib/utils";

interface DecisionTableProps {
  table: DMNDecisionTable;
  matchingRules: number[];
  hasEvaluated: boolean;
}

export function DecisionTableView({
  table,
  matchingRules,
  hasEvaluated,
}: DecisionTableProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">{table.name}</CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              {table.hitPolicy}{table.aggregation && ` (${table.aggregation})`}
            </Badge>
            <Badge variant="secondary" className="text-xs">
              {table.rules.length} reglas
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="w-12 text-center font-semibold">#</TableHead>
                {table.inputs.map((input) => (
                  <TableHead
                    key={input.id}
                    className="min-w-[140px] font-semibold"
                  >
                    <div className="flex flex-col gap-1">
                      <span>{input.label}</span>
                      <Badge variant="outline" className="w-fit text-xs font-normal">
                        {input.typeRef}
                      </Badge>
                    </div>
                  </TableHead>
                ))}
                <TableHead className="w-10 text-center">
                  <ArrowRight className="w-4 h-4 mx-auto text-muted-foreground" />
                </TableHead>
                {table.outputs.map((output) => (
                  <TableHead
                    key={output.id}
                    className="min-w-[140px] font-semibold bg-primary/5"
                  >
                    <div className="flex flex-col gap-1">
                      <span>{output.label || output.name}</span>
                      <Badge variant="outline" className="w-fit text-xs font-normal">
                        {output.typeRef}
                      </Badge>
                    </div>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {table.rules.map((rule, index) => {
                const isMatching = matchingRules.includes(index);
                return (
                  <TableRow
                    key={rule.id}
                    className={cn(
                      "transition-colors",
                      hasEvaluated && isMatching && "bg-success/10",
                      hasEvaluated && !isMatching && "opacity-40"
                    )}
                  >
                    <TableCell className="text-center font-mono text-sm">
                      {index + 1}
                    </TableCell>
                    {rule.inputEntries.map((entry, entryIndex) => {
                      const input = table.inputs[entryIndex];
                      return (
                        <TableCell key={entry.id}>
                          <EntryCell
                            text={entry.text}
                            typeRef={input?.typeRef || "string"}
                          />
                        </TableCell>
                      );
                    })}
                    <TableCell className="text-center">
                      {hasEvaluated && isMatching && (
                        <CheckCircle2 className="w-5 h-5 text-success mx-auto" />
                      )}
                    </TableCell>
                    {rule.outputEntries.map((entry, entryIndex) => {
                      const output = table.outputs[entryIndex];
                      return (
                        <TableCell
                          key={entry.id}
                          className={cn(
                            "bg-primary/5",
                            hasEvaluated && isMatching && "bg-success/15 font-medium"
                          )}
                        >
                          <span className={cn(
                            hasEvaluated && isMatching && "text-success"
                          )}>
                            {formatEntryValue(entry.text, output?.typeRef || "string")}
                          </span>
                        </TableCell>
                      );
                    })}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

function EntryCell({ text, typeRef }: { text: string; typeRef: string }) {
  if (text === "" || text === "-") {
    return (
      <div className="flex items-center gap-1 text-muted-foreground">
        <Minus className="w-4 h-4" />
        <span className="text-sm">Cualquiera</span>
      </div>
    );
  }

  if (typeRef === "boolean") {
    const isTrue = text === "true";
    return (
      <div className="flex items-center gap-2">
        {isTrue ? (
          <CheckCircle2 className="w-4 h-4 text-success" />
        ) : (
          <XCircle className="w-4 h-4 text-destructive" />
        )}
        <span className={cn(
          "text-sm font-medium",
          isTrue ? "text-success" : "text-destructive"
        )}>
          {isTrue ? "Sí" : "No"}
        </span>
      </div>
    );
  }

  return <span className="text-sm">{text.replace(/^"|"$/g, "")}</span>;
}
