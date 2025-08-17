import React, { useEffect, useState } from 'react';
import { Alert, Text, TextInput, TouchableOpacity, View, ScrollView, FlatList } from 'react-native';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { useRouter } from 'expo-router';
import { supabase } from '../utils/supabase';
import { formStyles as s } from './styles';

type Employee = {
  id?: number;
  name: string;
  age: number | null;
  email?: string | null;
  department?: string | null;
  phone?: string | null;
  created_at?: string;
};

const Schema = Yup.object({
  name: Yup.string().trim().required('Required'),
  age: Yup.string().matches(/^\d+$/, 'Number only').required('Required'),
  email: Yup.string().email('Invalid').optional(),
  department: Yup.string().trim().required('Required'),
  phone: Yup.string().optional(),
});

export default function EmployeeInfoScreen() {
  const router = useRouter();
  const [rows, setRows] = useState<Employee[]>([]);
  const [authed, setAuthed] = useState(false);

  // keep auth state in sync
  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setAuthed(!!session?.user);
    });
    supabase.auth.getUser().then(({ data }) => setAuthed(!!data.user));
    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  const load = async () => {
    try {
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .order('id', { ascending: false });
      if (error) throw error;
      setRows(data ?? []);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    }
  };

  useEffect(() => {
    if (authed) load();
  }, [authed]);

  if (!authed) {
    return (
      <View style={[s.page, { alignItems: 'center', justifyContent: 'center' }]}>
        <TouchableOpacity style={s.btn} onPress={() => router.replace('/(tabs)/signin')}>
          <Text style={s.btnTxt}>Sign in to continue</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={s.page} keyboardShouldPersistTaps="handled">
      <View style={s.wrap}>
        <Text style={s.title}>Employee Info</Text>

        <Formik
          initialValues={{ name: '', age: '', email: '', department: '', phone: '' }}
          validationSchema={Schema}
          onSubmit={async (v, { resetForm }) => {
            try {
              const row = {
                name: v.name.trim(),
                age: v.age ? Number(v.age) : null,
                email: v.email?.trim() || null,
                department: v.department.trim(),
                phone: v.phone?.trim() || null,
              };
              const { error } = await supabase.from('employees').insert(row).select().single();
              if (error) throw error;
              Alert.alert('Saved', 'Employee saved to the database.');
              resetForm();
              await load();
            } catch (e: any) {
              Alert.alert('Save failed', e.message ?? 'Try again');
            }
          }}
        >
          {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
            <>
              <Text style={s.label}>Name</Text>
              <TextInput
                style={s.input}
                value={values.name}
                onChangeText={handleChange('name')}
                onBlur={handleBlur('name')}
              />
              {touched.name && errors.name && <Text style={s.error}>{errors.name}</Text>}

              <Text style={s.label}>Age</Text>
              <TextInput
                style={s.input}
                value={values.age}
                keyboardType="numeric"
                onChangeText={handleChange('age')}
                onBlur={handleBlur('age')}
              />
              {touched.age && errors.age && <Text style={s.error}>{errors.age}</Text>}

              <Text style={s.label}>Email</Text>
              <TextInput
                style={s.input}
                value={values.email}
                autoCapitalize="none"
                keyboardType="email-address"
                onChangeText={handleChange('email')}
                onBlur={handleBlur('email')}
              />

              <Text style={s.label}>Department</Text>
              <TextInput
                style={s.input}
                value={values.department}
                onChangeText={handleChange('department')}
                onBlur={handleBlur('department')}
              />
              {touched.department && errors.department && (
                <Text style={s.error}>{errors.department}</Text>
              )}

              <Text style={s.label}>Phone Number</Text>
              <TextInput
                style={s.input}
                value={values.phone}
                keyboardType="phone-pad"
                onChangeText={handleChange('phone')}
                onBlur={handleBlur('phone')}
              />

              <TouchableOpacity style={s.btn} onPress={() => handleSubmit()}>
                <Text style={s.btnTxt}>SUBMIT</Text>
              </TouchableOpacity>
            </>
          )}
        </Formik>

        <FlatList
          data={rows}
          keyExtractor={(it) => String(it.id)}
          ListHeaderComponent={<Text style={[s.title, { marginTop: 24 }]}>Saved Employees</Text>}
          renderItem={({ item }) => (
            <View style={s.listCard}>
              <Text style={{ fontWeight: '600' }}>
                {item.name}
                {item.age ? ` (${item.age})` : ''}
              </Text>
              {!!item.email && <Text>{item.email}</Text>}
              <Text>
                {item.department}
                {item.phone ? ` • ${item.phone}` : ''}
              </Text>
            </View>
          )}
        />
      </View>
    </ScrollView>
  );
}
