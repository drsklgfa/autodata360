import React from 'react';
import { Document, Page, StyleSheet, Text, View, renderToBuffer } from '@react-pdf/renderer';
import { centsToBrl, type AutoScoreResult, type VehicleData } from '@autodata/shared';

const styles = StyleSheet.create({
  page: { padding: 36, fontSize: 10, fontFamily: 'Helvetica', color: '#111827' },
  header: { backgroundColor: '#0b1220', padding: 20, borderRadius: 8, marginBottom: 18 },
  brand: { color: '#38bdf8', fontSize: 22, fontWeight: 700 },
  subtitle: { color: '#e5e7eb', marginTop: 6 },
  section: { marginBottom: 16, padding: 14, border: '1 solid #d1d5db', borderRadius: 6 },
  title: { fontSize: 14, fontWeight: 700, marginBottom: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  score: { fontSize: 38, fontWeight: 700 },
  muted: { color: '#6b7280' },
  factor: { marginBottom: 4 },
  footer: { position: 'absolute', bottom: 22, left: 36, right: 36, fontSize: 8, color: '#6b7280' },
});

function ReportDocument({ reportId, vehicle, score, demo, sources }: { reportId: string; vehicle: VehicleData; score: AutoScoreResult; demo: boolean; sources: Array<{ provider: string; status: string; confidence?: number }> }) {
  return <Document title={`AutoData 360 - ${reportId}`}>
    <Page size="A4" style={styles.page}>
      <View style={styles.header}><Text style={styles.brand}>AutoData 360°</Text><Text style={styles.subtitle}>Relatório de inteligência veicular • {reportId}</Text></View>
      {demo && <View style={styles.section}><Text style={styles.title}>AMBIENTE DE DEMONSTRAÇÃO</Text><Text>Os dados apresentados neste documento são fictícios e não podem ser usados para decisões reais.</Text></View>}
      <View style={styles.section}><Text style={styles.title}>Identificação</Text><View style={styles.row}><Text>Placa</Text><Text>{String(vehicle.plate ?? '-')}</Text></View><View style={styles.row}><Text>Veículo</Text><Text>{[vehicle.brand, vehicle.model].filter(Boolean).join(' ') || '-'}</Text></View><View style={styles.row}><Text>Ano</Text><Text>{String(vehicle.year ?? '-')}</Text></View><View style={styles.row}><Text>FIPE</Text><Text>{vehicle.fipeValueCents ? centsToBrl(vehicle.fipeValueCents) : '-'}</Text></View><View style={styles.row}><Text>Débitos</Text><Text>{vehicle.debtsTotalCents ? centsToBrl(vehicle.debtsTotalCents) : 'Não identificados'}</Text></View></View>
      <View style={styles.section}><Text style={styles.title}>AutoScore</Text><Text style={styles.score}>{score.score}/100</Text><Text>{score.classification.replaceAll('_', ' ')}</Text>{score.factors.length ? score.factors.map((factor) => <Text key={factor.code} style={styles.factor}>• {factor.label}: {factor.impact} pontos</Text>) : <Text style={styles.muted}>Nenhum fator de penalização encontrado nas fontes consultadas.</Text>}</View>
      <View style={styles.section}><Text style={styles.title}>Fontes consultadas</Text>{sources.map((source) => <View style={styles.row} key={source.provider}><Text>{source.provider}</Text><Text>{source.status}{source.confidence ? ` • ${source.confidence}%` : ''}</Text></View>)}</View>
      <View style={styles.section}><Text style={styles.title}>Privacidade</Text><Text>Dados pessoais foram minimizados e mascarados. Endereços detalhados não são exibidos.</Text></View>
      <Text style={styles.footer}>Indicador informativo, sem garantia de procedência ou recomendação definitiva de compra. Confirme documentos e faça inspeção técnica presencial.</Text>
    </Page>
  </Document>;
}

export function renderReportPdf(input: Parameters<typeof ReportDocument>[0]) {
  return renderToBuffer(<ReportDocument {...input} />);
}
