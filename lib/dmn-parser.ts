export interface DMNInput {
  id: string;
  name: string;
  typeRef: string;
  label: string;
  allowedValues?: string[]; // Predefined values from inputValues
}

export interface DMNOutput {
  id: string;
  name: string;
  label: string;
  typeRef: string;
}

export interface DMNRuleEntry {
  id: string;
  text: string;
}

export interface DMNRule {
  id: string;
  inputEntries: DMNRuleEntry[];
  outputEntries: DMNRuleEntry[];
}

export interface DMNDecisionTable {
  id: string;
  name: string;
  hitPolicy: string;
  aggregation?: string;
  inputs: DMNInput[];
  outputs: DMNOutput[];
  rules: DMNRule[];
}

export interface DMNDefinition {
  id: string;
  name: string;
  namespace: string;
  exporter: string;
  exporterVersion: string;
  decisionTables: DMNDecisionTable[];
  knowledgeSource?: string;
}

export function parseDMN(xmlString: string): DMNDefinition {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlString, "text/xml");
  
  const definitions = doc.querySelector("definitions");
  if (!definitions) {
    throw new Error("Invalid DMN file: No definitions element found");
  }

  const id = definitions.getAttribute("id") || "";
  const name = definitions.getAttribute("name") || "";
  const namespace = definitions.getAttribute("namespace") || "";
  const exporter = definitions.getAttribute("exporter") || "";
  const exporterVersion = definitions.getAttribute("exporterVersion") || "";

  // Get knowledge source if exists
  const knowledgeSourceEl = doc.querySelector("knowledgeSource");
  const knowledgeSource = knowledgeSourceEl?.getAttribute("name") || undefined;

  const decisionTables: DMNDecisionTable[] = [];
  const decisions = doc.querySelectorAll("decision");

  decisions.forEach((decision) => {
    const decisionId = decision.getAttribute("id") || "";
    const decisionName = decision.getAttribute("name") || "";
    const decisionTable = decision.querySelector("decisionTable");
    
    if (!decisionTable) return;

    const hitPolicy = decisionTable.getAttribute("hitPolicy") || "UNIQUE";
    const aggregation = decisionTable.getAttribute("aggregation") || undefined;

    const inputs: DMNInput[] = [];
    const inputElements = decisionTable.querySelectorAll(":scope > input");
    
    inputElements.forEach((input) => {
      const inputId = input.getAttribute("id") || "";
      const inputLabel = input.getAttribute("label") || "";
      const inputExpression = input.querySelector("inputExpression");
      const typeRef = inputExpression?.getAttribute("typeRef") || "string";
      const textEl = inputExpression?.querySelector("text");
      const name = textEl?.textContent?.trim() || "";
      
      // Get allowed values if defined
      const inputValuesEl = input.querySelector("inputValues");
      let allowedValues: string[] | undefined;
      if (inputValuesEl) {
        const valuesText = inputValuesEl.querySelector("text")?.textContent || "";
        allowedValues = valuesText
          .split(",")
          .map(v => v.trim().replace(/^"|"$/g, ""))
          .filter(v => v.length > 0);
      }
      
      inputs.push({
        id: inputId,
        name,
        typeRef,
        label: inputLabel || formatLabel(name),
        allowedValues,
      });
    });

    const outputs: DMNOutput[] = [];
    const outputElements = decisionTable.querySelectorAll(":scope > output");
    
    outputElements.forEach((output) => {
      const outputId = output.getAttribute("id") || "";
      const outputName = output.getAttribute("name") || "";
      const outputLabel = output.getAttribute("label") || "";
      const typeRef = output.getAttribute("typeRef") || "string";
      
      outputs.push({
        id: outputId,
        name: outputName,
        label: outputLabel || formatLabel(outputName),
        typeRef,
      });
    });

    const rules: DMNRule[] = [];
    const ruleElements = decisionTable.querySelectorAll("rule");
    
    ruleElements.forEach((rule) => {
      const ruleId = rule.getAttribute("id") || "";
      
      const inputEntries: DMNRuleEntry[] = [];
      const inputEntryElements = rule.querySelectorAll("inputEntry");
      inputEntryElements.forEach((entry) => {
        const entryId = entry.getAttribute("id") || "";
        const textEl = entry.querySelector("text");
        const text = textEl?.textContent || "";
        inputEntries.push({ id: entryId, text });
      });

      const outputEntries: DMNRuleEntry[] = [];
      const outputEntryElements = rule.querySelectorAll("outputEntry");
      outputEntryElements.forEach((entry) => {
        const entryId = entry.getAttribute("id") || "";
        const textEl = entry.querySelector("text");
        const text = textEl?.textContent || "";
        outputEntries.push({ id: entryId, text });
      });

      rules.push({ id: ruleId, inputEntries, outputEntries });
    });

    decisionTables.push({
      id: decisionId,
      name: decisionName,
      hitPolicy,
      aggregation,
      inputs,
      outputs,
      rules,
    });
  });

  return {
    id,
    name,
    namespace,
    exporter,
    exporterVersion,
    decisionTables,
    knowledgeSource,
  };
}

function formatLabel(camelCase: string): string {
  // First, add spaces before capital letters
  let result = camelCase.replace(/([A-Z])/g, " $1").trim();
  
  // Replace common patterns for better readability
  const replacements: [RegExp, string][] = [
    // Comparisons
    [/\bMayor Igual\s*(\d+)/gi, ">= $1"],
    [/\bMayor Que\s*(\d+)/gi, "> $1"],
    [/\bMenor Igual\s*(\d+)/gi, "<= $1"],
    [/\bMenor Que\s*(\d+)/gi, "< $1"],
    [/\bIgual\s*(\d+)/gi, "= $1"],
    [/\bIgual A\s*(\d+)/gi, "= $1"],
    // Boolean question patterns
    [/\bTiene\b/gi, "Tiene"],
    [/\bEs\b/gi, "Es"],
    [/\bHa\b/gi, "Ha"],
    [/\bEn\b/gi, "en"],
    // Common abbreviations
    [/\bHW\b/g, "Hardware"],
    [/\bSW\b/g, "Software"],
    [/\bPro\b/g, "Pro"],
  ];
  
  for (const [pattern, replacement] of replacements) {
    result = result.replace(pattern, replacement);
  }
  
  // Capitalize first letter
  result = result.charAt(0).toUpperCase() + result.slice(1);
  
  // Add question mark for boolean-looking labels
  if (/^(Tiene|Es|Ha|Contrata|Cliente)/i.test(result) && !result.endsWith("?")) {
    result = "¿" + result + "?";
  }
  
  return result;
}

export function evaluateRule(
  rule: DMNRule,
  inputs: DMNInput[],
  inputValues: Record<string, boolean | string | number | null>
): boolean {
  return rule.inputEntries.every((entry, index) => {
    const input = inputs[index];
    const value = inputValues[input.name];
    
    // Empty entry means "any value" (wildcard)
    if (entry.text === "" || entry.text === "-") {
      return true;
    }
    
    // Boolean comparison
    if (input.typeRef === "boolean") {
      const expectedValue = entry.text === "true";
      return value === expectedValue;
    }
    
    // Number comparison
    if (input.typeRef === "number") {
      const numValue = Number(value);
      const entryText = entry.text.trim();
      
      // Handle comparison operators
      if (entryText.startsWith(">=")) {
        return numValue >= Number(entryText.slice(2).trim());
      }
      if (entryText.startsWith("<=")) {
        return numValue <= Number(entryText.slice(2).trim());
      }
      if (entryText.startsWith(">")) {
        return numValue > Number(entryText.slice(1).trim());
      }
      if (entryText.startsWith("<")) {
        return numValue < Number(entryText.slice(1).trim());
      }
      // Range: [min..max]
      const rangeMatch = entryText.match(/^\[(\d+)\.\.(\d+)\]$/);
      if (rangeMatch) {
        const min = Number(rangeMatch[1]);
        const max = Number(rangeMatch[2]);
        return numValue >= min && numValue <= max;
      }
      // Exact match
      return numValue === Number(entryText);
    }
    
    // String comparison - handle quoted values and multiple options
    const entryText = entry.text.trim();
    const stringValue = String(value);
    
    // Multiple options: "Option1","Option2"
    if (entryText.includes(",")) {
      const options = entryText.split(",").map(o => o.trim().replace(/^"|"$/g, ""));
      return options.includes(stringValue);
    }
    
    // Single quoted value
    const cleanEntry = entryText.replace(/^"|"$/g, "");
    return stringValue === cleanEntry;
  });
}

export function findMatchingRules(
  decisionTable: DMNDecisionTable,
  inputValues: Record<string, boolean | string | number | null>
): number[] {
  const matchingIndices: number[] = [];
  
  for (let index = 0; index < decisionTable.rules.length; index++) {
    const rule = decisionTable.rules[index];
    if (evaluateRule(rule, decisionTable.inputs, inputValues)) {
      matchingIndices.push(index);
      
      // For FIRST and UNIQUE hit policies, stop at the first matching rule
      // This prevents catch-all rules (all wildcards) from matching when a more specific rule already matched
      if (decisionTable.hitPolicy === "FIRST" || decisionTable.hitPolicy === "UNIQUE") {
        break;
      }
    }
  }
  
  return matchingIndices;
}

export function formatEntryValue(text: string, typeRef: string): string {
  if (text === "" || text === "-") {
    return "-";
  }
  
  if (typeRef === "boolean") {
    return text === "true" ? "Sí" : "No";
  }
  
  // Remove quotes from string values
  return text.replace(/^"|"$/g, "");
}
