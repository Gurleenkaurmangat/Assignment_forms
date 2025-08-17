import React from 'react';
import { Alert, Text, TextInput, TouchableOpacity, View, ScrollView } from 'react-native';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { useRouter, Link } from 'expo-router';
import { supabase } from '../utils/supabase';
import { formStyles as s } from './styles';

const Schema = Yup.object({
  email: Yup.string().email('Invalid').required('Required'),
  password: Yup.string().min(6, 'Min 6').required('Required'),
});

export default function SignInScreen() {
  const router = useRouter();

  return (
    <ScrollView style={s.page} keyboardShouldPersistTaps="handled">
      <View style={s.wrap}>
        <Text style={s.title}>Sign In</Text>

        <Formik
          initialValues={{ email: '', password: '' }}
          validationSchema={Schema}
          onSubmit={async ({ email, password }, { setSubmitting, resetForm }) => {
            try {
              const { data, error } = await supabase.auth.signInWithPassword({
                email: email.trim(),
                password,
              });

              if (error) {
                const msg = (error.message || '').toLowerCase();

                if (msg.includes('invalid login credentials')) {
                  Alert.alert(
                    'Check your details',
                    "Email or password is incorrect, or an account doesn't exist yet. If you're new, tap 'Create an account'."
                  );
                  setSubmitting(false);
                  return;
                }

                if (msg.includes('email not confirmed')) {
                  Alert.alert(
                    'Verify your email',
                    'Please confirm your email from your inbox, then try signing in.'
                  );
                  setSubmitting(false);
                  return;
                }

                Alert.alert('Sign in failed', error.message);
                setSubmitting(false);
                return;
              }

              Alert.alert('Welcome', 'Signed in successfully.');
              resetForm();              // ✅ clear fields after success
              router.replace('/employee'); // ✅ absolute path (no route group)
            } catch (e: any) {
              Alert.alert('Sign in failed', e?.message ?? 'Try again');
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ handleChange, handleBlur, handleSubmit, values, errors, touched, isSubmitting }) => (
            <>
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

              <TouchableOpacity
                style={[s.btn, isSubmitting && { opacity: 0.6 }]}
                onPress={() => handleSubmit()}
                disabled={isSubmitting}
              >
                <Text style={s.btnTxt}>{isSubmitting ? 'Please wait…' : 'SIGN IN'}</Text>
              </TouchableOpacity>

              <View style={{ height: 12 }} />
              {/* ✅ absolute path (no route group) */}
              <Link href="/signup" style={{ color: '#1E90FF', fontWeight: '600' }}>
                New here? Create an account
              </Link>
            </>
          )}
        </Formik>
      </View>
    </ScrollView>
  );
}
