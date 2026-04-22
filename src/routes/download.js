const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const { authMiddleware } = require('./auth');

const DOWNLOADS_DIR = path.join(__dirname, '../../downloads');

const RECIPE_FILES = [
  {
    id: 'receitas-completas',
    name: 'Receitas Airfryer - Livro Completo',
    description: '100+ receitas organizadas por categoria',
    filename: 'receitas-airfryer-completo.pdf',
    size: '12 MB',
    icon: '📖',
  },
  {
    id: 'carnes-frango',
    name: 'Carnes & Frango',
    description: '30 receitas de carnes e frango crocantes',
    filename: 'carnes-e-frango.pdf',
    size: '4 MB',
    icon: '🍗',
  },
  {
    id: 'lanches-salgados',
    name: 'Lanches & Salgados',
    description: '25 receitas de lanches e aperitivos',
    filename: 'lanches-e-salgados.pdf',
    size: '3.5 MB',
    icon: '🥪',
  },
  {
    id: 'legumes-vegetariano',
    name: 'Legumes & Vegetariano',
    description: '20 receitas saudáveis e vegetarianas',
    filename: 'legumes-e-vegetariano.pdf',
    size: '3 MB',
    icon: '🥦',
  },
  {
    id: 'doces-sobremesas',
    name: 'Doces & Sobremesas',
    description: '25 receitas de doces e sobremesas',
    filename: 'doces-e-sobremesas.pdf',
    size: '4 MB',
    icon: '🍰',
  },
  {
    id: 'guia-iniciantes',
    name: 'Guia do Iniciante',
    description: 'Dicas, tabela de temperaturas e tempos',
    filename: 'guia-iniciante-airfryer.pdf',
    size: '2 MB',
    icon: '📋',
  },
];

router.get('/files', authMiddleware, (req, res) => {
  const files = RECIPE_FILES.map(f => ({
    id: f.id,
    name: f.name,
    description: f.description,
    size: f.size,
    icon: f.icon,
    available: fs.existsSync(path.join(DOWNLOADS_DIR, f.filename)),
  }));
  res.json({ files });
});

router.get('/file/:id', authMiddleware, (req, res) => {
  const file = RECIPE_FILES.find(f => f.id === req.params.id);

  if (!file) {
    return res.status(404).json({ error: 'Arquivo não encontrado.' });
  }

  const filePath = path.join(DOWNLOADS_DIR, file.filename);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({
      error: 'Arquivo ainda não disponível. Em breve estará liberado.',
      comingSoon: true,
    });
  }

  res.download(filePath, file.filename);
});

module.exports = router;
