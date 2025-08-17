import { StyleSheet } from 'react-native';

export const formStyles = StyleSheet.create({
  page:   { flex: 1, backgroundColor: '#f5f5f5' },
  wrap:   { maxWidth: 1100, width: '100%', alignSelf: 'center', padding: 16 },
  title:  { fontSize: 20, fontWeight: '600', marginBottom: 16 },
  label:  { marginTop: 10, marginBottom: 6, color: '#111827' },
  input:  { borderWidth: 1, borderColor: '#C9C9C9', borderRadius: 2, backgroundColor: '#fff', padding: 10 },
  btn:    { marginTop: 16, backgroundColor: '#1E90FF', height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 2 },
  btnTxt: { color: '#fff', fontWeight: '600' },
  error:  { color: 'red', marginTop: 4 },
  listCard:{ borderWidth: 1, borderColor: '#E5E7EB', backgroundColor:'#fff', padding: 12, marginTop: 10 }
});
