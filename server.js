// ============================================================================
// EXERCÍCIO INDIVIDUAL - AULA 13 (EXPRESS + SUPABASE) - ALUNO 10
// TEMA: Pizzaria Delivery (Sabores)
// ============================================================================

const express = require('express');
const cors = require('cors');
const supabase = require('./supabaseClient');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares essenciais para interpretar JSON no req.body
app.use(cors());
app.use(express.json());

// ----------------------------------------------------------------------------
// [R] READ - Listar todos os sabores de pizza
// ----------------------------------------------------------------------------
app.get('/api/pizzas', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('pizzas')
      .select('*')
      .order('id', { ascending: true });

    if (error) return res.status(400).json({ erro: error.message });

    return res.status(200).json(data);
  } catch (err) {
    return res.status(500).json({ erro: 'Falha interna ao buscar pizzas.' });
  }
});

// ----------------------------------------------------------------------------
// [C] CREATE - Cadastrar um novo sabor de pizza
// ----------------------------------------------------------------------------
app.post('/api/pizzas', async (req, res) => {
  try {
    const { sabor, ingredientes, preco_grande, disponivel } = req.body;

    if (!sabor || !ingredientes || preco_grande === undefined) {
      return res.status(400).json({
        erro: 'Campos obrigatórios: sabor, ingredientes e preco_grande.'
      });
    }

    const { data, error } = await supabase
      .from('pizzas')
      .insert([{
        sabor,
        ingredientes,
        preco_grande,
        disponivel: disponivel !== undefined ? disponivel : true
      }])
      .select();

    if (error) return res.status(400).json({ erro: error.message });

    return res.status(201).json({
      mensagem: 'Sabor de pizza cadastrado com sucesso!',
      pizza: data[0]
    });
  } catch (err) {
    return res.status(500).json({ erro: 'Falha interna ao criar sabor de pizza.' });
  }
});

// ----------------------------------------------------------------------------
// [U] UPDATE TOTAL (PUT) - Substitui todos os dados da pizza pelo ID
// ----------------------------------------------------------------------------
app.put('/api/pizzas/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { sabor, ingredientes, preco_grande, disponivel } = req.body;

    // 1. O Porteiro: Validação básica do ID e campos obrigatórios do PUT
    if (isNaN(Number(id))) {
      return res.status(400).json({ erro: 'O ID informado na URL deve ser numérico.' });
    }
    if (!sabor || !ingredientes || preco_grande === undefined) {
      return res.status(400).json({
        erro: 'No método PUT, envie todos os campos: sabor, ingredientes e preco_grande.'
      });
    }

    // 2. Execução com Mira Cirúrgica (.eq) + .select() para confirmar alteração
    const { data, error } = await supabase
      .from('pizzas')
      .update({
        sabor,
        ingredientes,
        preco_grande,
        disponivel: disponivel !== undefined ? disponivel : true
      })
      .eq('id', id) // TRAVA DE SEGURANÇA OBRIGATÓRIA!
      .select();

    if (error) return res.status(400).json({ erro: error.message });

    // 3. O Arquivista: Verifica se algum registro foi realmente encontrado
    if (data.length === 0) {
      return res.status(404).json({
        erro: `Pizza com ID ${id} não encontrada para atualização!`
      });
    }

    return res.status(200).json({
      mensagem: 'Sabor de pizza atualizado por completo (PUT)!',
      pizza: data[0]
    });
  } catch (err) {
    return res.status(500).json({ erro: 'Erro interno no servidor.' });
  }
});

// ----------------------------------------------------------------------------
// [U] UPDATE PARCIAL (PATCH) - Atualiza ingredientes, preco_grande ou disponivel
// Aceita perfeitamente o JSON: { "preco_grande": 64.90, "disponivel": true }
// ----------------------------------------------------------------------------
app.patch('/api/pizzas/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const camposParaAtualizar = req.body;

    if (isNaN(Number(id))) {
      return res.status(400).json({ erro: 'ID inválido.' });
    }
    if (!camposParaAtualizar || Object.keys(camposParaAtualizar).length === 0) {
      return res.status(400).json({ erro: 'Envie ao menos um campo no corpo da requisição.' });
    }

    const { data, error } = await supabase
      .from('pizzas')
      .update(camposParaAtualizar)
      .eq('id', id) // TRAVA DE SEGURANÇA OBRIGATÓRIA!
      .select();

    if (error) return res.status(400).json({ erro: error.message });

    if (data.length === 0) {
      return res.status(404).json({ erro: `Pizza ID ${id} não encontrada.` });
    }

    return res.status(200).json({
      mensagem: 'Sabor de pizza atualizado com sucesso (PATCH)!',
      pizza: data[0]
    });
  } catch (err) {
    return res.status(500).json({ erro: 'Erro interno no servidor.' });
  }
});

// ----------------------------------------------------------------------------
// [D] DELETE CIRÚRGICO - Remove um sabor que não teve saída no cardápio
// ----------------------------------------------------------------------------
app.delete('/api/pizzas/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (isNaN(Number(id))) {
      return res.status(400).json({ erro: 'O ID deve ser um número válido.' });
    }

    const { data, error } = await supabase
      .from('pizzas')
      .delete()
      .eq('id', id) // TRAVA DE SEGURANÇA OBRIGATÓRIA!
      .select();

    if (error) return res.status(400).json({ erro: error.message });

    if (data.length === 0) {
      return res.status(404).json({
        erro: `Pizza com ID ${id} não encontrada para exclusão!`
      });
    }

    return res.status(200).json({
      mensagem: 'Sabor removido do cardápio com sucesso!',
      pizza_apagada: data[0]
    });
  } catch (err) {
    return res.status(500).json({ erro: 'Falha interna ao excluir sabor de pizza.' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor da Pizzaria rodando em http://localhost:${PORT}`);
});
