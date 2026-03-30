import bcrypt from 'bcryptjs';
import { sequelize } from './config/banco.js';
import { Aluno } from './models/alunoM.js';
import { Personal } from './models/personalM.js';

async function seedDatabase() {
    try {
        console.log('🚀 Iniciando seed do banco de dados...');

        // Sincronizar tabelas primeiro
        console.log('🔄 Sincronizando tabelas...');
        await sequelize.sync({ force: false });
        console.log('✅ Tabelas sincronizadas!');

        // Hash das senhas
        const senhaAluno = await bcrypt.hash('senha123', 10);
        const senhaPersonal = await bcrypt.hash('senha123', 10);

        console.log('👨‍🎓 Criando usuário de teste...');
        const [aluno, createdAluno] = await Aluno.findOrCreate({
            where: { email: 'murilo@email.com' },
            defaults: {
                nome: 'Murilo Borges',
                email: 'murilo@email.com',
                senha: senhaAluno,
                genero_id: 1,
                objetivo_id: 2
            }
        });

        console.log('🏋️‍♂️ Criando personal de teste...');
        const [personal, createdPersonal] = await Personal.findOrCreate({
            where: { email: 'joao@email.com' },
            defaults: {
                nome: 'João Trainer',
                email: 'joao@email.com',
                senha: senhaPersonal,
                genero_id: 1,
                cref: 'CREF12345'
            }
        });

        console.log('✅ Seed concluído com sucesso!');
        console.log('\n📊 Usuários criados:');
        console.log('• Aluno: murilo@email.com / senha123');
        console.log('• Personal: joao@email.com / senha123');
        console.log('\n🎯 Execute: npm start');
        console.log('Teste login: POST /auth/aluno ou POST /auth/personal');

    } catch (error) {
        console.error('❌ Erro no seed:', error);
    } finally {
        await sequelize.close();
    }
}

seedDatabase();