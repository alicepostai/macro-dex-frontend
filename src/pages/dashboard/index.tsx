import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Container,
  Heading,
  HStack,
  Input,
  SimpleGrid,
  Text,
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

interface Album {
  id: string;
  title: string;
  description?: string;
  photos?: Array<{ id: string }>;
}

export const Dashboard = () => {
  const navigate = useNavigate();
  const [albums, setAlbums] = useState<Album[]>([]);
  const [newAlbumTitle, setNewAlbumTitle] = useState('');
  const [newAlbumDesc, setNewAlbumDesc] = useState('');

  const userName = localStorage.getItem('user') || 'Explorador';

  useEffect(() => {
    loadAlbums();
  }, []);

  const loadAlbums = async () => {
    try {
      const response = await api.get('/albums');
      setAlbums(response.data);
    } catch (error) {
      console.error('Erro ao carregar álbuns', error);
    }
  };

  const handleCreateAlbum = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!newAlbumTitle.trim()) {
      alert('Informe o título do álbum.');
      return;
    }

    try {
      await api.post('/albums', {
        title: newAlbumTitle.trim(),
        description: newAlbumDesc.trim(),
      });

      setNewAlbumTitle('');
      setNewAlbumDesc('');
      loadAlbums();
    } catch (error: any) {
      const message = error.response?.data?.message || 'Erro ao criar álbum.';
      alert(Array.isArray(message) ? message.join('\n') : message);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  return (
    <Box bg="gray.950" minH="100vh" color="white">
      <Box bg="gray.900" p={4} borderBottom="1px solid" borderColor="green.800">
        <Container
          maxW="container.xl"
          display="flex"
          justifyContent="space-between"
          alignItems="center"
        >
          <Heading size="lg" color="green.500">
            MacroDex
          </Heading>

          <HStack gap={4} alignItems="center">
            <Text>Olá, {userName}</Text>
            <Button
              color="white"
              _hover={{ bg: 'green.700' }}
              onClick={handleLogout}
            >
              Sair
            </Button>
          </HStack>
        </Container>
      </Box>

      <Container maxW="container.xl" py={8}>
        <Box
          bg="gray.900"
          p={6}
          borderRadius="lg"
          mb={10}
          border="1px solid"
          borderColor="green.800"
        >
          <form onSubmit={handleCreateAlbum}>
            <SimpleGrid columns={{ base: 1, md: 3 }} gap={4}>
              <Input
                placeholder="Título (ex: Besouros)"
                value={newAlbumTitle}
                onChange={(e) => setNewAlbumTitle(e.target.value)}
                bg="gray.800"
                border="none"
              />
              <Input
                placeholder="Descrição"
                value={newAlbumDesc}
                onChange={(e) => setNewAlbumDesc(e.target.value)}
                bg="gray.800"
                border="none"
              />
              <Button
                type="submit"
                bg="green.600"
                color="white"
                _hover={{ bg: 'green.700' }}
              >
                Criar Álbum
              </Button>
            </SimpleGrid>
          </form>
        </Box>

        <Heading size="md" mb={6}>
          Meus Álbuns
        </Heading>

        {albums.length === 0 ? (
          <Text color="gray.400">
            Você ainda não possui álbuns cadastrados.
          </Text>
        ) : (
          <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap={6}>
            {albums.map((album) => (
              <Box
                key={album.id}
                p={6}
                bg="gray.900"
                borderRadius="lg"
                border="1px solid"
                borderColor="green.800"
                cursor="pointer"
                _hover={{
                  borderColor: 'green.500',
                  transform: 'translateY(-5px)',
                }}
                transition="all 0.2s"
                onClick={() => navigate(`/album/${album.id}`)}
              >
                <Heading size="md" color="green.400">
                  {album.title}
                </Heading>

                <Text color="gray.400" mb={2} fontSize="sm">
                  {album.description}
                </Text>

                <Text fontSize="sm" color="gray.500">
                  {(album.photos?.length || 0).toString()} foto(s)
                </Text>
              </Box>
            ))}
          </SimpleGrid>
        )}
      </Container>
    </Box>
  );
};
