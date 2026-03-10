import { useState } from 'react';
import {
  Box,
  Button,
  Container,
  Heading,
  Input,
  VStack,
  Stack,
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

export const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      await api.post('/user', { name, email, password });
      alert('Cadastro realizado com sucesso! Você já pode fazer login.');

      navigate('/');
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        'Erro ao cadastrar. Verifique se os dados estão de acordo com o que é solicitado.';

      alert(Array.isArray(message) ? message.join('\n') : message);
    }
  };

  return (
    <Box bg="gray.950" minH="100vh" display="flex" alignItems="center">
      <Container
        maxW="md"
        bg="gray.900"
        p={8}
        borderRadius="xl"
        border="1px solid"
        borderColor="green.900"
      >
        <VStack gap={6}>
          <Heading size="2xl" color="gray.400">
            Criar Conta
          </Heading>

          <form onSubmit={handleRegister} style={{ width: '100%' }}>
            <Stack gap={4}>
              <Input
                placeholder="Seu nome"
                value={name}
                onChange={(e) => setName(e.target.value)}
                bg="gray.800"
                color="gray.300"
                border="none"
                required
              />

              <Input
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                bg="gray.800"
                color="gray.300"
                border="none"
                required
              />

              <Input
                type="password"
                placeholder="Senha (Mínimo 8 caracteres, A-Z, a-z, 0-9 e símbolo)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                bg="gray.800"
                color="gray.300"
                border="none"
                required
              />

              <Button
                type="submit"
                bg="green.600"
                _hover={{ bg: 'green.700' }}
                width="100%"
              >
                Cadastrar
              </Button>
            </Stack>
          </form>

          <Button color="gray.400" size="sm" onClick={() => navigate('/')}>
            Já possui uma conta? Voltar para o login
          </Button>
        </VStack>
      </Container>
    </Box>
  );
};
