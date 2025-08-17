import React from 'react';
import { Alert, Text, TextInput, TouchableOpacity, View, ScrollView } from 'react-native';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { useRouter, Link } from 'expo-router';
import { supabase } from '../utils/supabase';
import { formStyles as s } from './styles';

const Schema = Yup.object({
  name: Yup.string().trim().required('Required'),
  email: Yup.string().email('Invalid').required('Required'),
  password: Yup.string().min(6, 'Min 6').required('Required'),
  confirm: Yup.string()
    .oneOf([Yup.ref('password')], 'Passwords must match')
    .required('Required'),
});

export default function SignUpScreen() {
  const router = useRouter();

  return (
    <ScrollView style={s.page} keyboardShouldPersistTaps="handled">
      <View style={s.wrap}>
        <Text style={s.title}>Sign Up</Text>

        <Formik
          initialValues={{ name: '', email: '', password: '', confirm: '' }}
          validationSchema={Schema}
          onSubmit={async ({ name, email, password }, { setSubmitting, resetForm }) => {
            try {
              const cleanEmail = email.trim();
              const cleanName  = name.trim();

              const { data, error } = await supabase.auth.signUp({
                email: cleanEmail,
                password,
              });

              if (error) {
                const msg = (error.message || '').toLowerCase();

                // Common duplicate-account messages from Supabase
                if (
                  msg.includes('already registered') ||
                  msg.includes('already exists') ||
                  msg.includes('user already exists')
                ) {
                  Alert.alert('Account exists', 'This email is already registered. Please sign in.');
                  // Stay on page so they can tap the link (or navigate if you prefer):
                  // router.replace('/signin');
                  setSubmitting(false);
                  return;
                }

                Alert.alert('Sign up failed', error.message);
                setSubmitting(false);
                return;
              }

              // Optional: store name in user metadata (non-blocking)
              await supabase.auth.updateUser({ data: { name: cleanName } }).catch(() => {});

              // If email confirmation is ON, no session until they confirm
              const needsEmailVerify = !data.session;
              Alert.alert(
                needsEmailVerify ? 'Check your email' : 'Success',
                needsEmailVerify
                  ? 'We sent a verification link. Verify your email, then sign in.'
                  : 'Account created. Please sign in.'
              );

              resetForm();          // ✅ clear form
              router.replace('/signin'); // ✅ absolute path (no route group)
            } catch (e: any) {
              Alert.alert('Sign up failed', e?.message ?? 'Try again');
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ handleChange, handleBlur, handleSubmit, values, errors, touched, isSubmitting }) => (
            <>
              <Text style={s.label}>Name</Text>
              <TextInput
                style={s.input}
                value={values.name}
                onChangeText={handleChange('name')}
                onBlur={handleBlur('name')}
              />
              {touched.name && errors.name && <Text style={s.error}>{errors.name}</Text>}

              <Text style={s.label}>Email</Text>
              <TextInput
                style={s.input}
                value={values.email}
                autoCapitalize="none"
                keyboardType="email-address"
                onChangeText={handleChange('email')}
                onBlur={handleBlur('email')}
              />
              {touched.email && errors.email && <Text style={s.error}>{errors.email}</Text>}

              <Text style={s.label}>Password</Text>
              <TextInput
                style={s.input}
                value={values.password}
                secureTextEntry
                onChangeText={handleChange('password')}
                onBlur={handleBlur('password')}
              />
              {touched.password && errors.password && <Text style={s.error}>{errors.password}</Text>}

              <Text style={s.label}>Confirm Password</Text>
              <TextInput
                style={s.input}
                value={values.confirm}
                secureTextEntry
                onChangeText={handleChange('confirm')}
                onBlur={handleBlur('confirm')}
              />
              {touched.confirm && errors.confirm && <Text style={s.error}>{errors.confirm}</Text>}

              <TouchableOpacity
                style={[s.btn, isSubmitting && { opacity: 0.6 }]}
                onPress={() => handleSubmit()}
                disabled={isSubmitting}
              >
                <Text style={s.btnTxt}>{isSubmitting ? 'Please wait…' : 'SIGN UP'}</Text>
              </TouchableOpacity>

              <View style={{ height: 12 }} />
              <Link href="/signin" style={{ color: '#1E90FF', fontWeight: '600' }}>
                Already have an account? Sign In
              </Link>
            </>
          )}
        </Formik>
      </View>
    </ScrollView>
  );
}
