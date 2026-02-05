exports.formatCurrency = (amount) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(amount);
};

exports.formatDate = (date) => {
  return new Intl.DateTimeFormat('pt-BR').format(new Date(date));
};

exports.calculatePercentage = (part, total) => {
  if (total === 0) return 0;
  return Math.round((part / total) * 100);
};