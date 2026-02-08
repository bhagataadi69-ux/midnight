'use client';

import React, { useState } from 'react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card, CardBody, CardHeader } from '../ui/Card';

interface DisclosureField {
  key: string;
  label: string;
  description: string;
  value?: string;
  isRequired: boolean;
}

interface SelectiveDisclosureProps {
  title: string;
  description: string;
  fields: DisclosureField[];
  onSubmit: (disclosedKeys: string[]) => Promise<void>;
  isGeneratingProof: boolean;
  proofType: string;
}

export function SelectiveDisclosure({
  title,
  description,
  fields,
  onSubmit,
  isGeneratingProof,
  proofType,
}: SelectiveDisclosureProps) {
  const [disclosed, setDisclosed] = useState<Set<string>>(() => {
    const required = new Set<string>();
    fields.forEach((f) => {
      if (f.isRequired) required.add(f.key);
    });
    return required;
  });

  const toggleField = (key: string) => {
    const field = fields.find((f) => f.key === key);
    if (field?.isRequired) return;

    setDisclosed((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const handleSubmit = () => {
    onSubmit(Array.from(disclosed));
  };

  return (
    <Card>
      <CardHeader>
        <h3 className="text-lg font-semibold text-midnight-900">{title}</h3>
        <p className="text-sm text-gray-500 mt-1">{description}</p>
      </CardHeader>
      <CardBody>
        {/* Field selection */}
        <div className="space-y-3">
          {fields.map((field) => {
            const isDisclosed = disclosed.has(field.key);
            return (
              <div
                key={field.key}
                className={`flex items-center justify-between p-3 rounded-lg border transition-all cursor-pointer ${
                  isDisclosed
                    ? 'border-veteran-300 bg-veteran-50'
                    : 'border-gray-200 bg-gray-50'
                } ${field.isRequired ? 'cursor-default' : 'hover:border-midnight-300'}`}
                onClick={() => toggleField(field.key)}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">{field.label}</span>
                    {field.isRequired && (
                      <Badge variant="info">Required</Badge>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {field.description}
                  </p>
                  {field.value && isDisclosed && (
                    <p className="text-xs text-veteran-600 font-mono mt-1">
                      Will reveal: {field.value}
                    </p>
                  )}
                </div>
                <div className="ml-4">
                  {isDisclosed ? (
                    <Badge variant="revealed">REVEALED</Badge>
                  ) : (
                    <Badge variant="hidden">HIDDEN</Badge>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Preview */}
        <div className="mt-6 p-4 bg-midnight-50 rounded-lg border border-midnight-200">
          <h4 className="text-sm font-semibold text-midnight-800 mb-2">
            Verifier will see:
          </h4>
          <div className="space-y-1">
            {fields.map((field) => (
              <div key={field.key} className="flex justify-between text-sm">
                <span className="text-gray-600">{field.label}:</span>
                <span
                  className={
                    disclosed.has(field.key)
                      ? 'text-veteran-600 font-medium'
                      : 'text-gray-400 italic'
                  }
                >
                  {disclosed.has(field.key)
                    ? field.value || 'Verified'
                    : '********'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Submit */}
        <div className="mt-6">
          <Button
            variant="secondary"
            size="lg"
            className="w-full"
            onClick={handleSubmit}
            isLoading={isGeneratingProof}
            disabled={isGeneratingProof}
          >
            {isGeneratingProof
              ? 'Generating Zero-Knowledge Proof...'
              : `Generate ${proofType} Proof`}
          </Button>
        </div>
      </CardBody>
    </Card>
  );
}
