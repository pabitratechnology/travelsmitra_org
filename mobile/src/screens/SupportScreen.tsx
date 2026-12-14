import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import { mobileApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

export function SupportScreen({ route }: any) {
  const { user } = useAuth();
  const initialDesk: 'USER' | 'PARTNER' =
    route?.params?.desk === 'PARTNER' || user?.role === 'HOTEL_PARTNER' ? 'PARTNER' : 'USER';

  const [desk, setDesk] = useState<'USER' | 'PARTNER'>(initialDesk);
  const [name, setName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [businessName, setBusinessName] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [tickets, setTickets] = useState<any[]>([]);

  const isPartner = desk === 'PARTNER';

  const loadTickets = async () => {
    if (!user) return;
    try {
      const res = await mobileApi.getMySupportTickets(desk);
      setTickets(res?.data || []);
    } catch {
      setTickets([]);
    }
  };

  useEffect(() => {
    loadTickets();
  }, [user, desk]);

  const submit = async () => {
    if (!name.trim() || !email.trim() || !phone.trim() || !subject.trim() || !message.trim()) {
      Alert.alert('Required', 'Please fill in all fields.');
      return;
    }
    setSending(true);
    try {
      const payload = {
        contactName: name.trim(),
        contactEmail: email.trim(),
        contactPhone: phone.trim(),
        category: isPartner ? 'Partner Portal Support' : 'Booking & Reservation Help',
        priority: isPartner ? 'HIGH' : 'NORMAL',
        subject: subject.trim(),
        message: message.trim(),
        ...(isPartner && businessName.trim() ? { businessName: businessName.trim() } : {}),
      };
      const res = isPartner
        ? await mobileApi.submitPartnerSupport(payload)
        : await mobileApi.submitUserSupport(payload);
      Alert.alert(
        'Ticket Created!',
        `Reference: ${res?.data?.referenceCode}\nA confirmation email has been sent to ${email.trim()}.`,
      );
      setSubject('');
      setMessage('');
      loadTickets();
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Could not send ticket.');
    } finally {
      setSending(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 12 }}>
      <Text style={styles.title}>Contact &amp; Support Hub</Text>
      <Text style={styles.sub}>Separate desks for Guests &amp; Business Owners — confirmation emailed automatically.</Text>

      {/* Odisha HQ & Direct Contact Card */}
      <View style={styles.hqCard}>
        <View style={styles.hqRow}>
          <Ionicons name="location-outline" size={16} color={COLORS.gold} />
          <Text style={styles.hqText}>Odisha HQ: Bhubaneswar &amp; Puri, Odisha, India</Text>
        </View>
        <View style={styles.hqRow}>
          <Ionicons name="mail-outline" size={16} color={COLORS.gold} />
          <Text style={styles.hqText}>
            {isPartner ? 'hoteltravelmitra@gmail.com (4h Priority SLA)' : 'hoteltravelmitra@gmail.com (24h SLA)'}
          </Text>
        </View>
        <View style={styles.hqRow}>
          <Ionicons name="call-outline" size={16} color={COLORS.gold} />
          <Text style={styles.hqText}>+91 89262 56472 · +91 83390 15475</Text>
        </View>
        <View style={styles.hqRow}>
          <Ionicons name="time-outline" size={16} color={COLORS.gold} />
          <Text style={styles.hqText}>Mon – Sun · 9:00 AM – 8:30 PM IST</Text>
        </View>
      </View>

      <View style={styles.switchRow}>
        <TouchableOpacity
          onPress={() => setDesk('USER')}
          style={[styles.switchBtn, !isPartner && { backgroundColor: COLORS.navy }]}
        >
          <Text style={[styles.switchText, !isPartner && { color: COLORS.white }]}>Guest Support</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setDesk('PARTNER')}
          style={[styles.switchBtn, isPartner && { backgroundColor: COLORS.teal }]}
        >
          <Text style={[styles.switchText, isPartner && { color: COLORS.white }]}>Partner Support</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <TextInput value={name} onChangeText={setName} placeholder="Full Name *" style={styles.input} />
        <TextInput value={email} onChangeText={setEmail} placeholder="Email Address *" keyboardType="email-address" autoCapitalize="none" style={styles.input} />
        <TextInput value={phone} onChangeText={setPhone} placeholder="Mobile Number *" keyboardType="phone-pad" style={styles.input} />
        {isPartner && (
          <TextInput value={businessName} onChangeText={setBusinessName} placeholder="Business / Property Name" style={styles.input} />
        )}
        <TextInput value={subject} onChangeText={setSubject} placeholder="Subject *" style={styles.input} />
        <TextInput
          value={message}
          onChangeText={setMessage}
          placeholder="How can we help you?"
          multiline
          style={[styles.input, { height: 100, textAlignVertical: 'top' }]}
        />
        <TouchableOpacity
          onPress={submit}
          disabled={sending}
          style={[styles.btn, { backgroundColor: isPartner ? COLORS.teal : COLORS.navy }]}
        >
          <Text style={styles.btnText}>
            {sending ? 'Sending...' : isPartner ? 'Send to Partner Support' : 'Send to Guest Support'}
          </Text>
        </TouchableOpacity>
      </View>

      {user && tickets.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>My {isPartner ? 'Partner' : 'Guest'} Tickets ({tickets.length})</Text>
          {tickets.slice(0, 5).map((t) => (
            <View key={t.id} style={styles.ticketRow}>
              <Text style={styles.ticketRef}>{t.referenceCode}</Text>
              <Text style={styles.ticketStatus}>{t.leadStatus}</Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.ivory },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.navy },
  sub: { fontSize: 12, color: COLORS.muted, marginTop: -6 },
  hqCard: { backgroundColor: COLORS.navy, borderRadius: 14, padding: 14, gap: 7 },
  hqRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  hqText: { color: COLORS.white, fontSize: 12, fontWeight: '600' },
  switchRow: { flexDirection: 'row', gap: 8 },
  switchBtn: { flex: 1, paddingVertical: 11, borderRadius: 10, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.ivoryDeep, alignItems: 'center' },
  switchText: { fontSize: 12, fontWeight: '800', color: COLORS.navy },
  card: { backgroundColor: COLORS.white, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: COLORS.ivoryDeep, gap: 10 },
  input: { backgroundColor: COLORS.ivory, borderWidth: 1, borderColor: COLORS.ivoryDeep, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13, color: COLORS.text },
  btn: { borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 4 },
  btnText: { color: COLORS.white, fontWeight: '800', fontSize: 13 },
  sectionTitle: { fontSize: 14, fontWeight: '800', color: COLORS.navy },
  ticketRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: COLORS.ivory },
  ticketRef: { fontSize: 12, fontWeight: '800', color: COLORS.navy },
  ticketStatus: { fontSize: 11, fontWeight: '700', color: COLORS.teal },
});
