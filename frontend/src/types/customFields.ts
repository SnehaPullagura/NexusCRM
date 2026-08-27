export type CustomFieldType =
  | 'TEXT'
  | 'NUMBER'
  | 'CURRENCY'
  | 'DATE'
  | 'SELECT'
  | 'MULTI_SELECT'
  | 'BOOLEAN'
  | 'URL'
  | 'EMAIL'
  | 'PHONE';

export interface CustomFieldDefinition {
  id: string;
  organization_id: string;
  entity_type: string;
  field_key: string;
  label: string;
  field_type: CustomFieldType;
  description?: string;
  placeholder?: string;
  is_required: boolean;
  default_value?: string;
  options?: string[];
  validation_regex?: string;
  min_value?: number;
  max_value?: number;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface CustomFieldDefinitionCreate {
  entity_type: string;
  field_key: string;
  label: string;
  field_type: CustomFieldType;
  description?: string;
  placeholder?: string;
  is_required?: boolean;
  default_value?: string;
  options?: string[];
  validation_regex?: string;
  min_value?: number;
  max_value?: number;
  sort_order?: number;
}

export interface EntityCustomFieldsResponse {
  entity_type: string;
  entity_id: string;
  definitions: CustomFieldDefinition[];
  values: Record<string, any>;
}

export interface SaveCustomFieldsRequest {
  values: Record<string, any>;
}
