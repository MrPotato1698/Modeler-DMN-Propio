"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PlayCircle, RotateCcw, Info } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { DMNInput } from "@/lib/dmn-parser";

interface InputFormProps {
  inputs: DMNInput[];
  values: Record<string, boolean | string | number | null>;
  onChange: (name: string, value: boolean | string | number | null) => void;
  onTest: () => void;
  onReset: () => void;
  hasResult: boolean;
}

export function InputForm({
  inputs,
  values,
  onChange,
  onTest,
  onReset,
  hasResult,
}: InputFormProps) {
  const renderInput = (input: DMNInput) => {
    const currentValue = values[input.name];

    // Boolean type
    if (input.typeRef === "boolean") {
      return (
        <Select
          value={currentValue === null ? "null" : String(currentValue)}
          onValueChange={(val) => {
            if (val === "null") {
              onChange(input.name, null);
            } else {
              onChange(input.name, val === "true");
            }
          }}
        >
          <SelectTrigger id={input.id} className="w-full">
            <SelectValue placeholder="Seleccionar valor" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="null">
              <span className="text-muted-foreground">Sin seleccionar</span>
            </SelectItem>
            <SelectItem value="true">
              <span className="text-emerald-600">Si (true)</span>
            </SelectItem>
            <SelectItem value="false">
              <span className="text-red-600">No (false)</span>
            </SelectItem>
          </SelectContent>
        </Select>
      );
    }

    // String type with allowed values
    if (input.typeRef === "string" && input.allowedValues && input.allowedValues.length > 0) {
      return (
        <Select
          value={currentValue === null ? "__none__" : String(currentValue)}
          onValueChange={(val) => onChange(input.name, val === "__none__" ? null : val)}
        >
          <SelectTrigger id={input.id} className="w-full">
            <SelectValue placeholder="Seleccionar valor" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__none__">
              <span className="text-muted-foreground">Sin seleccionar</span>
            </SelectItem>
            {input.allowedValues.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      );
    }

    // Number type
    if (input.typeRef === "number") {
      return (
        <Input
          id={input.id}
          type="number"
          placeholder="Introducir valor numerico"
          value={currentValue === null ? "" : String(currentValue)}
          onChange={(e) => {
            const val = e.target.value;
            if (val === "") {
              onChange(input.name, null);
            } else {
              onChange(input.name, Number(val));
            }
          }}
          className="w-full"
        />
      );
    }

    // Default: String type (free text)
    return (
      <Input
        id={input.id}
        type="text"
        placeholder="Introducir valor"
        value={currentValue === null ? "" : String(currentValue)}
        onChange={(e) => {
          const val = e.target.value;
          onChange(input.name, val === "" ? null : val);
        }}
        className="w-full"
      />
    );
  };

  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold">
          Parametros de Entrada
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {inputs.map((input) => (
            <div key={input.id} className="space-y-2">
              <div className="flex items-center gap-2">
                <Label htmlFor={input.id} className="text-sm font-medium">
                  {input.label}
                </Label>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="w-3.5 h-3.5 text-muted-foreground cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="text-xs">
                        <span className="text-muted-foreground">Variable: </span>
                        <code className="font-mono bg-muted px-1 rounded">{input.name}</code>
                      </p>
                      <p className="text-xs mt-1">
                        <span className="text-muted-foreground">Tipo: </span>
                        <span className="font-medium">{input.typeRef}</span>
                      </p>
                      {input.allowedValues && input.allowedValues.length > 0 && (
                        <p className="text-xs mt-1">
                          <span className="text-muted-foreground">Valores: </span>
                          <span className="font-medium">{input.allowedValues.join(", ")}</span>
                        </p>
                      )}
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              {renderInput(input)}
            </div>
          ))}
          
          <div className="flex gap-3 pt-4">
            <Button
              onClick={onTest}
              className="flex-1 bg-primary hover:bg-primary/90"
            >
              <PlayCircle className="w-4 h-4 mr-2" />
              TEST
            </Button>
            {hasResult && (
              <Button
                onClick={onReset}
                variant="outline"
                className="flex-1"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Reiniciar
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
