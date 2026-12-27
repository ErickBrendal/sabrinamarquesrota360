// Pix "copia e cola" estático (BR Code, padrão EMV do Banco Central) com valor e identificador do pedido.
// Não é cobrança automática: a confirmação do pagamento é feita pelos administradores no painel.
const tlv = (id: string, v: string) => `${id}${String(v.length).padStart(2, '0')}${v}`;
const strip = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9 .\-@+_]/g, '').trim();

export function crc16(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let b = 0; b < 8; b++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

export function pixPayload({ chave, nome, cidade, valor, txid }: { chave: string; nome: string; cidade: string; valor: number; txid: string }): string {
  const mai = tlv('00', 'br.gov.bcb.pix') + tlv('01', chave.trim());
  const body = tlv('00', '01') + tlv('26', mai) + tlv('52', '0000') + tlv('53', '986') + tlv('54', valor.toFixed(2)) + tlv('58', 'BR')
    + tlv('59', strip(nome).slice(0, 25).toUpperCase()) + tlv('60', strip(cidade).slice(0, 15).toUpperCase())
    + tlv('62', tlv('05', txid.replace(/[^A-Za-z0-9]/g, '').slice(0, 25) || '***')) + '6304';
  return body + crc16(body);
}
