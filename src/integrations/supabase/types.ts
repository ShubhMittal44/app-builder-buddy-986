export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      clients: {
        Row: {
          client_name: string
          client_name_norm: string
          created_at: string | null
          id: string
          notes: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          client_name: string
          client_name_norm: string
          created_at?: string | null
          id?: string
          notes?: string | null
          updated_at?: string | null
        }
        Update: {
          client_name?: string
          client_name_norm?: string
          created_at?: string | null
          id?: string
          notes?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      customer_ledger_entries: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          customer_id: string
          entry_date: string
          entry_type: string
          id: string
          notes: string | null
          order_id: string | null
          payment_mode: string | null
          source: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string
          created_by?: string | null
          customer_id: string
          entry_date?: string
          entry_type: string
          id?: string
          notes?: string | null
          order_id?: string | null
          payment_mode?: string | null
          source?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          customer_id?: string
          entry_date?: string
          entry_type?: string
          id?: string
          notes?: string | null
          order_id?: string | null
          payment_mode?: string | null
          source?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_ledger_entries_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_ledger_entries_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      customers: {
        Row: {
          address: string | null
          assigned_salesperson_id: string | null
          city: string | null
          created_at: string
          customer_name: string
          customer_name_norm: string
          id: string
          notes: string | null
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          assigned_salesperson_id?: string | null
          city?: string | null
          created_at?: string
          customer_name: string
          customer_name_norm: string
          id?: string
          notes?: string | null
          phone?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          assigned_salesperson_id?: string | null
          city?: string | null
          created_at?: string
          customer_name?: string
          customer_name_norm?: string
          id?: string
          notes?: string | null
          phone?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "customers_assigned_salesperson_id_fkey"
            columns: ["assigned_salesperson_id"]
            isOneToOne: false
            referencedRelation: "ledger_salespersons"
            referencedColumns: ["id"]
          },
        ]
      }
      daybook_entries: {
        Row: {
          advance_amount: number | null
          challan_number: string
          client_id: string
          created_at: string | null
          entry_date: string
          id: string
          notes: string | null
          total_amount: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          advance_amount?: number | null
          challan_number: string
          client_id: string
          created_at?: string | null
          entry_date?: string
          id?: string
          notes?: string | null
          total_amount?: number | null
          updated_at?: string | null
        }
        Update: {
          advance_amount?: number | null
          challan_number?: string
          client_id?: string
          created_at?: string | null
          entry_date?: string
          id?: string
          notes?: string | null
          total_amount?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "daybook_entries_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      glass_stock_items: {
        Row: {
          breadth: number
          comment: string | null
          created_at: string
          glass_variant_id: string
          id: string
          length: number
          number_of_sheets: number
          unit: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          breadth: number
          comment?: string | null
          created_at?: string
          glass_variant_id: string
          id?: string
          length: number
          number_of_sheets?: number
          unit?: string
          updated_at?: string
        }
        Update: {
          breadth?: number
          comment?: string | null
          created_at?: string
          glass_variant_id?: string
          id?: string
          length?: number
          number_of_sheets?: number
          unit?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "glass_stock_items_glass_variant_id_fkey"
            columns: ["glass_variant_id"]
            isOneToOne: false
            referencedRelation: "glass_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      glass_types: {
        Row: {
          created_at: string
          glass_type_name: string
          id: string
          notes: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          glass_type_name: string
          id?: string
          notes?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          glass_type_name?: string
          id?: string
          notes?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      glass_variants: {
        Row: {
          color: string | null
          company_purchased: string
          created_at: string
          glass_type_id: string
          id: string
          notes: string | null
          thickness: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          company_purchased: string
          created_at?: string
          glass_type_id: string
          id?: string
          notes?: string | null
          thickness: string
          updated_at?: string
        }
        Update: {
          color?: string | null
          company_purchased?: string
          created_at?: string
          glass_type_id?: string
          id?: string
          notes?: string | null
          thickness?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "glass_variants_glass_type_id_fkey"
            columns: ["glass_type_id"]
            isOneToOne: false
            referencedRelation: "glass_types"
            referencedColumns: ["id"]
          },
        ]
      }
      income_expense_audit: {
        Row: {
          deleted_at: string
          deleted_by: string | null
          id: string
          previous_values: NonNullable<Json>
          transaction_id: string
        }
        ComputedFields: never
        Insert: {
          deleted_at?: string
          deleted_by?: string | null
          id?: string
          previous_values: NonNullable<Json>
          transaction_id: string
        }
        Update: {
          deleted_at?: string
          deleted_by?: string | null
          id?: string
          previous_values?: NonNullable<Json>
          transaction_id?: string
        }
        Relationships: []
      }
      income_expense_categories: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      income_expense_transactions: {
        Row: {
          amount: number
          category_id: string
          created_at: string
          created_by: string | null
          id: string
          note: string | null
          payment_date: string
          payment_mode: string | null
          transaction_type: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          category_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string | null
          payment_date: string
          payment_mode?: string | null
          transaction_type: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          amount?: number
          category_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string | null
          payment_date?: string
          payment_mode?: string | null
          transaction_type?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "income_expense_transactions_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "income_expense_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_activity_log: {
        Row: {
          action_type: string
          change_request_id: string | null
          changed_at: string
          changed_by: string | null
          comment: string | null
          glass_stock_item_id: string | null
          glass_type_id: string | null
          glass_variant_id: string | null
          id: string
          new_stand_quantity: number | null
          new_total_quantity: number | null
          new_value: Json | null
          old_value: Json | null
          previous_stand_quantity: number | null
          previous_total_quantity: number | null
          requested_by: string | null
          stand_id: string | null
          stand_number: string | null
        }
        ComputedFields: never
        Insert: {
          action_type: string
          change_request_id?: string | null
          changed_at?: string
          changed_by?: string | null
          comment?: string | null
          glass_stock_item_id?: string | null
          glass_type_id?: string | null
          glass_variant_id?: string | null
          id?: string
          new_stand_quantity?: number | null
          new_total_quantity?: number | null
          new_value?: Json | null
          old_value?: Json | null
          previous_stand_quantity?: number | null
          previous_total_quantity?: number | null
          requested_by?: string | null
          stand_id?: string | null
          stand_number?: string | null
        }
        Update: {
          action_type?: string
          change_request_id?: string | null
          changed_at?: string
          changed_by?: string | null
          comment?: string | null
          glass_stock_item_id?: string | null
          glass_type_id?: string | null
          glass_variant_id?: string | null
          id?: string
          new_stand_quantity?: number | null
          new_total_quantity?: number | null
          new_value?: Json | null
          old_value?: Json | null
          previous_stand_quantity?: number | null
          previous_total_quantity?: number | null
          requested_by?: string | null
          stand_id?: string | null
          stand_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inventory_activity_log_change_request_id_fkey"
            columns: ["change_request_id"]
            isOneToOne: false
            referencedRelation: "inventory_change_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_activity_log_glass_stock_item_id_fkey"
            columns: ["glass_stock_item_id"]
            isOneToOne: false
            referencedRelation: "glass_stock_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_activity_log_glass_type_id_fkey"
            columns: ["glass_type_id"]
            isOneToOne: false
            referencedRelation: "glass_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_activity_log_glass_variant_id_fkey"
            columns: ["glass_variant_id"]
            isOneToOne: false
            referencedRelation: "glass_variants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_activity_log_stand_id_fkey"
            columns: ["stand_id"]
            isOneToOne: false
            referencedRelation: "stands"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_change_requests: {
        Row: {
          action_type: string
          affected_stand_id: string | null
          affected_stock_item_id: string | null
          changes: NonNullable<Json>
          created_at: string
          id: string
          operations: NonNullable<Json>
          original_values: Json | null
          rejection_reason: string | null
          request_number: number
          requested_by: string
          requester_role: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          summary: string
          updated_at: string
          _inv_apply: undefined | null
        }
        ComputedFields: "_inv_apply"
        Insert: {
          action_type: string
          affected_stand_id?: string | null
          affected_stock_item_id?: string | null
          changes?: NonNullable<Json>
          created_at?: string
          id?: string
          operations: NonNullable<Json>
          original_values?: Json | null
          rejection_reason?: string | null
          request_number?: never
          requested_by: string
          requester_role: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          summary: string
          updated_at?: string
        }
        Update: {
          action_type?: string
          affected_stand_id?: string | null
          affected_stock_item_id?: string | null
          changes?: NonNullable<Json>
          created_at?: string
          id?: string
          operations?: NonNullable<Json>
          original_values?: Json | null
          rejection_reason?: string | null
          request_number?: never
          requested_by?: string
          requester_role?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          summary?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_change_requests_affected_stand_id_fkey"
            columns: ["affected_stand_id"]
            isOneToOne: false
            referencedRelation: "stands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_change_requests_affected_stock_item_id_fkey"
            columns: ["affected_stock_item_id"]
            isOneToOne: false
            referencedRelation: "glass_stock_items"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_master_options: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          kind: string
          label: string
          option_key: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          kind: string
          label: string
          option_key: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          kind?: string
          label?: string
          option_key?: string
          updated_at?: string
        }
        Relationships: []
      }
      inventory_stand_quantities: {
        Row: {
          created_at: string
          id: string
          inventory_id: string
          quantity: number
          stand_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          inventory_id: string
          quantity?: number
          stand_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          inventory_id?: string
          quantity?: number
          stand_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_stand_quantities_inventory_id_fkey"
            columns: ["inventory_id"]
            isOneToOne: false
            referencedRelation: "glass_stock_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_stand_quantities_stand_id_fkey"
            columns: ["stand_id"]
            isOneToOne: false
            referencedRelation: "stands"
            referencedColumns: ["id"]
          },
        ]
      }
      ledger_salespersons: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          address: string | null
          advance_amount: number | null
          assign_site: Database["public"]["Enums"]["site_enum"] | null
          city: string | null
          created_at: string | null
          customer_id: string | null
          customer_name: string
          estimated_duration: number | null
          files: Json | null
          freight_amount: number | null
          id: string
          notes: string | null
          order_date: string
          order_number: number
          order_type: string
          phone: string | null
          processing_site: Database["public"]["Enums"]["site_enum"] | null
          stage: Database["public"]["Enums"]["order_stage_enum"]
          timeline: Json | null
          total_amount: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          advance_amount?: number | null
          assign_site?: Database["public"]["Enums"]["site_enum"] | null
          city?: string | null
          created_at?: string | null
          customer_id?: string | null
          customer_name: string
          estimated_duration?: number | null
          files?: Json | null
          freight_amount?: number | null
          id?: string
          notes?: string | null
          order_date?: string
          order_number?: number
          order_type?: string
          phone?: string | null
          processing_site?: Database["public"]["Enums"]["site_enum"] | null
          stage?: Database["public"]["Enums"]["order_stage_enum"]
          timeline?: Json | null
          total_amount?: number | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          advance_amount?: number | null
          assign_site?: Database["public"]["Enums"]["site_enum"] | null
          city?: string | null
          created_at?: string | null
          customer_id?: string | null
          customer_name?: string
          estimated_duration?: number | null
          files?: Json | null
          freight_amount?: number | null
          id?: string
          notes?: string | null
          order_date?: string
          order_number?: number
          order_type?: string
          phone?: string | null
          processing_site?: Database["public"]["Enums"]["site_enum"] | null
          stage?: Database["public"]["Enums"]["order_stage_enum"]
          timeline?: Json | null
          total_amount?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      other_entries: {
        Row: {
          amount: number
          created_at: string | null
          entry_date: string
          id: string
          notes: string | null
          service: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string | null
          entry_date?: string
          id?: string
          notes?: string | null
          service: string
          updated_at?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          entry_date?: string
          id?: string
          notes?: string | null
          service?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          display_name: string | null
          email: string
          is_active: boolean
          role: Database["public"]["Enums"]["role_enum"]
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          display_name?: string | null
          email: string
          is_active?: boolean
          role?: Database["public"]["Enums"]["role_enum"]
          updated_at?: string | null
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          display_name?: string | null
          email?: string
          is_active?: boolean
          role?: Database["public"]["Enums"]["role_enum"]
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      rama_entries: {
        Row: {
          advance_amount: number | null
          challan_number: string
          client_id: string
          created_at: string | null
          entry_date: string
          id: string
          notes: string | null
          total_amount: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          advance_amount?: number | null
          challan_number: string
          client_id: string
          created_at?: string | null
          entry_date?: string
          id?: string
          notes?: string | null
          total_amount?: number | null
          updated_at?: string | null
        }
        Update: {
          advance_amount?: number | null
          challan_number?: string
          client_id?: string
          created_at?: string | null
          entry_date?: string
          id?: string
          notes?: string | null
          total_amount?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "rama_entries_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_members: {
        Row: {
          active: boolean | null
          created_at: string | null
          id: string
          monthly_salary: number
          notes: string | null
          staff_name: string
          staff_type: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean | null
          created_at?: string | null
          id?: string
          monthly_salary: number
          notes?: string | null
          staff_name: string
          staff_type?: string | null
          updated_at?: string | null
        }
        Update: {
          active?: boolean | null
          created_at?: string | null
          id?: string
          monthly_salary?: number
          notes?: string | null
          staff_name?: string
          staff_type?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      staff_transactions: {
        Row: {
          created_at: string | null
          entry_date: string
          id: string
          money_taken: number
          notes: string | null
          staff_id: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          entry_date?: string
          id?: string
          money_taken?: number
          notes?: string | null
          staff_id: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          entry_date?: string
          id?: string
          money_taken?: number
          notes?: string | null
          staff_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "staff_transactions_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff_members"
            referencedColumns: ["id"]
          },
        ]
      }
      stands: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          notes: string | null
          stand_number: string
          stand_number_norm: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          notes?: string | null
          stand_number: string
          stand_number_norm: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          notes?: string | null
          stand_number?: string
          stand_number_norm?: string
          updated_at?: string
        }
        Relationships: []
      }
      toughened_diary_entries: {
        Row: {
          advance_amount: number | null
          challan_number: string
          client_id: string
          created_at: string | null
          entry_date: string
          id: string
          notes: string | null
          total_amount: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          advance_amount?: number | null
          challan_number: string
          client_id: string
          created_at?: string | null
          entry_date?: string
          id?: string
          notes?: string | null
          total_amount?: number | null
          updated_at?: string | null
        }
        Update: {
          advance_amount?: number | null
          challan_number?: string
          client_id?: string
          created_at?: string | null
          entry_date?: string
          id?: string
          notes?: string | null
          total_amount?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "toughened_diary_entries_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      user_admin_audit_log: {
        Row: {
          action: string
          changed_at: string
          changed_by: string | null
          id: string
          new_value: Json | null
          old_value: Json | null
          target_email: string | null
          target_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          changed_at?: string
          changed_by?: string | null
          id?: string
          new_value?: Json | null
          old_value?: Json | null
          target_email?: string | null
          target_user_id?: string | null
        }
        Update: {
          action?: string
          changed_at?: string
          changed_by?: string | null
          id?: string
          new_value?: Json | null
          old_value?: Json | null
          target_email?: string | null
          target_user_id?: string | null
        }
        Relationships: []
      }
      user_module_permissions: {
        Row: {
          can_add: boolean
          can_edit: boolean
          can_view: boolean
          created_at: string
          id: string
          module_key: string
          updated_at: string
          updated_by: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          can_add?: boolean
          can_edit?: boolean
          can_view?: boolean
          created_at?: string
          id?: string
          module_key: string
          updated_at?: string
          updated_by?: string | null
          user_id: string
        }
        Update: {
          can_add?: boolean
          can_edit?: boolean
          can_view?: boolean
          created_at?: string
          id?: string
          module_key?: string
          updated_at?: string
          updated_by?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_module_permissions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      vehicle_transactions: {
        Row: {
          amount: number
          created_at: string | null
          entry_date: string
          id: string
          notes: string | null
          reason: string
          updated_at: string | null
          vehicle_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string | null
          entry_date?: string
          id?: string
          notes?: string | null
          reason: string
          updated_at?: string | null
          vehicle_id: string
        }
        Update: {
          amount?: number
          created_at?: string | null
          entry_date?: string
          id?: string
          notes?: string | null
          reason?: string
          updated_at?: string | null
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_transactions_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicles: {
        Row: {
          active: boolean | null
          created_at: string | null
          id: string
          notes: string | null
          updated_at: string | null
          vehicle_number: string
          vehicle_type: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean | null
          created_at?: string | null
          id?: string
          notes?: string | null
          updated_at?: string | null
          vehicle_number: string
          vehicle_type: string
        }
        Update: {
          active?: boolean | null
          created_at?: string | null
          id?: string
          notes?: string | null
          updated_at?: string | null
          vehicle_number?: string
          vehicle_type?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      _inv_apply: {
        Args: {
          req: Omit<
            Database["public"]["Tables"]["inventory_change_requests"]["Row"],
            Database["public"]["Tables"]["inventory_change_requests"]["ComputedFields"]
          >
        }
        Returns: undefined
      }
      _inv_cols: { Args: { tbl: string }; Returns: string[] }
      _inv_log: {
        Args: { entry: Json; req_id: string; requester: string }
        Returns: undefined
      }
      _inv_norm: { Args: { v: string }; Returns: string }
      _inv_required_perms: { Args: { ops: Json }; Returns: string[] }
      _inv_resolve: { Args: { refs: Json; vals: Json }; Returns: Json }
      admin_customer_ledger_summary:
        | { Args: { customer_ids: string[] }; Returns: Json }
        | {
            Args: { customer_ids: string[]; from_date: string; to_date: string }
            Returns: Json
          }
      admin_income_expense_summary: {
        Args: {
          category_ids?: string[]
          date_from?: string
          date_to?: string
          search_text?: string
          type_filter?: string
        }
        Returns: Json
      }
      admin_stand_inventory_snapshot: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      has_module_perm: {
        Args: { _action: string; _module: string; _user_id: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["role_enum"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: { _user_id: string }; Returns: boolean }
      review_inventory_change_request: {
        Args: { p_decision: string; p_reason?: string; p_request_id: string }
        Returns: string
      }
      submit_inventory_change_request: {
        Args: {
          p_action_type: string
          p_changes?: Json
          p_operations: Json
          p_original_values?: Json
          p_stand_id?: string
          p_stock_item_id?: string
          p_summary: string
        }
        Returns: string
      }
    }
    Enums: {
      order_stage_enum:
        | "intake"
        | "assign_site"
        | "processing"
        | "dispatch"
        | "fitting"
        | "closed"
      role_enum: "admin" | "manager" | "staff"
      site_enum: "naka" | "godown"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      order_stage_enum: [
        "intake",
        "assign_site",
        "processing",
        "dispatch",
        "fitting",
        "closed",
      ],
      role_enum: ["admin", "manager", "staff"],
      site_enum: ["naka", "godown"],
    },
  },
} as const
