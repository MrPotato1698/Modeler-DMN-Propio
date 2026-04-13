"use client";

import { useState, useCallback } from "react";
import { Header } from "@/components/header";
import { FileUpload } from "@/components/file-upload";
import { FileInfo } from "@/components/file-info";
import { DecisionTableView } from "@/components/decision-table";
import { InputForm } from "@/components/input-form";
import { ResultPanel } from "@/components/result-panel";
import { SampleFiles } from "@/components/sample-files";
import { parseDMN, findMatchingRules } from "@/lib/dmn-parser";
import type { DMNDefinition, DMNDecisionTable } from "@/lib/dmn-parser";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

export default function Home() {
  const [definition, setDefinition] = useState<DMNDefinition | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const [selectedTableId, setSelectedTableId] = useState<string>("");
  const [inputValues, setInputValues] = useState<Record<string, boolean | string | number | null>>({});
  const [matchingRules, setMatchingRules] = useState<number[]>([]);
  const [hasEvaluated, setHasEvaluated] = useState(false);

  const handleFileLoad = useCallback((content: string, name: string) => {
    try {
      const parsed = parseDMN(content);
      setDefinition(parsed);
      setFileName(name);
      
      // Select first decision table by default
      if (parsed.decisionTables.length > 0) {
        const firstTable = parsed.decisionTables[0];
        setSelectedTableId(firstTable.id);
        
        // Initialize input values
        const initialValues: Record<string, boolean | string | null> = {};
        firstTable.inputs.forEach((input) => {
          initialValues[input.name] = null;
        });
        setInputValues(initialValues);
      }
      
      // Reset evaluation state
      setMatchingRules([]);
      setHasEvaluated(false);
    } catch (error) {
      console.error("Error parsing DMN file:", error);
      alert("Error al parsear el archivo DMN. Asegúrate de que es un archivo válido.");
    }
  }, []);

  const handleTableChange = useCallback((tableId: string) => {
    if (!definition) return;
    
    setSelectedTableId(tableId);
    const table = definition.decisionTables.find((t) => t.id === tableId);
    
    if (table) {
      const newValues: Record<string, boolean | string | null> = {};
      table.inputs.forEach((input) => {
        newValues[input.name] = null;
      });
      setInputValues(newValues);
    }
    
    setMatchingRules([]);
    setHasEvaluated(false);
  }, [definition]);

  const handleInputChange = useCallback((name: string, value: boolean | string | number | null) => {
    setInputValues((prev) => ({ ...prev, [name]: value }));
  }, []);

  const handleTest = useCallback(() => {
    if (!definition) return;
    
    const table = definition.decisionTables.find((t) => t.id === selectedTableId);
    if (!table) return;
    
    const matches = findMatchingRules(table, inputValues);
    setMatchingRules(matches);
    setHasEvaluated(true);
  }, [definition, selectedTableId, inputValues]);

  const handleReset = useCallback(() => {
    if (!definition) return;
    
    const table = definition.decisionTables.find((t) => t.id === selectedTableId);
    if (table) {
      const resetValues: Record<string, boolean | string | null> = {};
      table.inputs.forEach((input) => {
        resetValues[input.name] = null;
      });
      setInputValues(resetValues);
    }
    
    setMatchingRules([]);
    setHasEvaluated(false);
  }, [definition, selectedTableId]);

  const handleClose = useCallback(() => {
    setDefinition(null);
    setFileName("");
    setSelectedTableId("");
    setInputValues({});
    setMatchingRules([]);
    setHasEvaluated(false);
  }, []);

  const selectedTable = definition?.decisionTables.find((t) => t.id === selectedTableId);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        {!definition ? (
          <div className="max-w-xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-foreground mb-2">
                Motor de Reglas DMN
              </h2>
              <p className="text-muted-foreground">
                Carga un archivo DMN para visualizar y evaluar las tablas de decisión
              </p>
            </div>
            <FileUpload onFileLoad={handleFileLoad} />
            <SampleFiles onLoadSample={handleFileLoad} />
          </div>
        ) : (
          <div className="space-y-6">
            <FileInfo
              definition={definition}
              fileName={fileName}
              onClose={handleClose}
            />
            
            {definition.decisionTables.length > 1 ? (
              <Tabs value={selectedTableId} onValueChange={handleTableChange}>
                <TabsList>
                  {definition.decisionTables.map((table) => (
                    <TabsTrigger key={table.id} value={table.id}>
                      {table.name}
                    </TabsTrigger>
                  ))}
                </TabsList>
                {definition.decisionTables.map((table) => (
                  <TabsContent key={table.id} value={table.id} className="mt-6">
                    <TableContent
                      table={table}
                      inputValues={inputValues}
                      matchingRules={selectedTableId === table.id ? matchingRules : []}
                      hasEvaluated={selectedTableId === table.id && hasEvaluated}
                      onInputChange={handleInputChange}
                      onTest={handleTest}
                      onReset={handleReset}
                    />
                  </TabsContent>
                ))}
              </Tabs>
            ) : selectedTable ? (
              <TableContent
                table={selectedTable}
                inputValues={inputValues}
                matchingRules={matchingRules}
                hasEvaluated={hasEvaluated}
                onInputChange={handleInputChange}
                onTest={handleTest}
                onReset={handleReset}
              />
            ) : null}
          </div>
        )}
      </main>
      
      <footer className="border-t border-border bg-card py-4">
        <div className="container mx-auto px-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-muted-foreground">
            <span>IBÑ DMN Rules Engine</span>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">
                Reemplazando Camunda 8
              </Badge>
              <span className="text-xs">Para presentaciones internas</span>
              <a
                href="https://github.com/MrPotato1698/Modeler-DMN-Propio"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs underline underline-offset-2 hover:text-foreground transition-colors"
              >
                Repositorio GitHub
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

interface TableContentProps {
  table: DMNDecisionTable;
  inputValues: Record<string, boolean | string | number | null>;
  matchingRules: number[];
  hasEvaluated: boolean;
  onInputChange: (name: string, value: boolean | string | number | null) => void;
  onTest: () => void;
  onReset: () => void;
}

function TableContent({
  table,
  inputValues,
  matchingRules,
  hasEvaluated,
  onInputChange,
  onTest,
  onReset,
}: TableContentProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr,320px]">
      <div className="space-y-6">
        <DecisionTableView
          table={table}
          matchingRules={matchingRules}
          hasEvaluated={hasEvaluated}
        />
        
        {hasEvaluated && (
          <ResultPanel
            table={table}
            matchingRules={matchingRules}
            inputValues={inputValues}
          />
        )}
      </div>
      
      <div className="lg:sticky lg:top-4 lg:self-start">
        <InputForm
          inputs={table.inputs}
          values={inputValues}
          onChange={onInputChange}
          onTest={onTest}
          onReset={onReset}
          hasResult={hasEvaluated}
        />
      </div>
    </div>
  );
}
