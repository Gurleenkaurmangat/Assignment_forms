// api.ts
import { supabase } from './supabase';

// Sign Up User
export const signUpUser = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;
  return data;
};

// Sign In User
export const signInUser = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
};

// Save Employee Form
export const saveEmployee = async (employee: { name: string; position: string; email: string }) => {
  const { data, error } = await supabase.from('employees').insert([employee]);
  if (error) throw error;
  return data;
};

// Fetch Employees
export const fetchEmployees = async () => {
  const { data, error } = await supabase.from('employees').select('*');
  if (error) throw error;
  return data;
};
