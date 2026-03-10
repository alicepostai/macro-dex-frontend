import { useState } from 'react';
import {
  Box,
  Button,
  Input,
  VStack,
  Heading,
  Container,
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      const response = await api.post('/auth/login', { email, password });
      const { access_token, user } = response.data;

      localStorage.setItem('token', access_token);
      user?.name && localStorage.setItem('user', user.name);

      navigate('/dashboard');
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        'Erro ao fazer o login. Verifique seu e-mail e senha.';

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
            Boas-vindas ao MacroDex
          </Heading>

          <form onSubmit={handleLogin} style={{ width: '100%' }}>
            <VStack gap={4}>
              <Input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                placeholder="seu@email.com"
                color="gray.300"
                bg="gray.800"
                border="none"
                required
              />

              <Input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                placeholder="********"
                color="gray.300"
                bg="gray.800"
                border="none"
                required
              />

              <Button
                type="submit"
                bg="green.600"
                color="white"
                _hover={{ bg: 'green.700' }}
                width="100%"
              >
                Entrar
              </Button>

              <Button
                color="gray.400"
                size="sm"
                onClick={() => navigate('/register')}
              >
                Não possui cadastro? Cadastre-se
              </Button>
            </VStack>
          </form>
        </VStack>
      </Container>
    </Box>
  );
};
