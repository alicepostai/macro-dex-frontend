import { useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  Container,
  Heading,
  Input,
  SimpleGrid,
  Text,
  Image,
  Stack,
  HStack,
  VStack,
} from '@chakra-ui/react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';

interface Photo {
  id: string;
  title: string;
  description?: string;
  sizeInBytes: number;
  dominantColor?: string;
  acquisitionDate: string;
  url: string;
}

interface Album {
  id: string;
  title: string;
  description?: string;
  photos: Photo[];
}

const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('pt-BR');
};

export const AlbumDetails = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [album, setAlbum] = useState<Album | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [photoDescription, setPhotoDescription] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadAlbumData = async () => {
    try {
      const response = await api.get(`/albums/${id}`);
      setAlbum(response.data);
      setEditTitle(response.data.title);
      setEditDesc(response.data.description || '');
    } catch {
      navigate('/dashboard');
    }
  };

  useEffect(() => {
    loadAlbumData();
  }, [id]);

  const handleUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!file || !title.trim() || !id) {
      alert('Informe um título e selecione um arquivo.');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('albumId', id);
    formData.append('title', title.trim());
    formData.append('description', photoDescription.trim());

    try {
      await api.post('/photos/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setFile(null);
      setTitle('');
      setPhotoDescription('');

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      loadAlbumData();
    } catch (error: any) {
      const message =
        error.response?.data?.message || 'Erro no upload da foto.';
      alert(Array.isArray(message) ? message.join('\n') : message);
    }
  };

  const handleUpdateAlbum = async () => {
    if (!editTitle.trim()) {
      alert('O título do álbum é obrigatório.');
      return;
    }

    try {
      await api.patch(`/albums/${id}`, {
        title: editTitle.trim(),
        description: editDesc.trim(),
      });

      setIsEditing(false);
      loadAlbumData();
    } catch (error: any) {
      const message =
        error.response?.data?.message || 'Erro ao atualizar álbum.';
      alert(Array.isArray(message) ? message.join('\n') : message);
    }
  };

  const handleDeleteAlbum = async () => {
    if (!window.confirm('Excluir este álbum?')) return;

    try {
      await api.delete(`/albums/${id}`);
      navigate('/dashboard');
    } catch (error: any) {
      const message = error.response?.data?.message || 'Erro ao excluir álbum.';
      alert(Array.isArray(message) ? message.join('\n') : message);
    }
  };

  const handleDeletePhoto = async (photoId: string) => {
    if (!window.confirm('Excluir esta foto?')) return;

    try {
      await api.delete(`/photos/${photoId}`);
      loadAlbumData();
    } catch (error: any) {
      const message = error.response?.data?.message || 'Erro ao excluir foto.';
      alert(Array.isArray(message) ? message.join('\n') : message);
    }
  };

  if (!album) {
    return <Text p={10}>Carregando...</Text>;
  }

  return (
    <Box bg="gray.950" minH="100vh" color="white" py={8}>
      <Container maxW="container.xl">
        <Button
          onClick={() => navigate('/dashboard')}
          variant="ghost"
          color="green.400"
          mb={4}
        >
          {' '}
          ← Voltar aos meus álbuns{' '}
        </Button>

        <HStack justifyContent="space-between" mb={8} alignItems="flex-start">
          <VStack align="start" gap={1}>
            {isEditing ? (
              <Stack gap={2}>
                <Input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  bg="gray.900"
                />
                <Input
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  bg="gray.900"
                />
                <HStack>
                  <Button
                    size="sm"
                    colorScheme="green"
                    onClick={handleUpdateAlbum}
                  >
                    Salvar
                  </Button>
                  <Button size="sm" onClick={() => setIsEditing(false)}>
                    Cancelar
                  </Button>
                </HStack>
              </Stack>
            ) : (
              <>
                <Heading color="green.500">{album.title}</Heading>
                <Text color="gray.400">
                  {album.description || 'Sem descrição.'}
                </Text>
                <Button
                  size="xs"
                  color="green.600"
                  onClick={() => setIsEditing(true)}
                >
                  Editar detalhes
                </Button>
              </>
            )}
          </VStack>

          <VStack align="end">
            <HStack mb={2}>
              <Button
                size="xs"
                onClick={() => setViewMode('grid')}
                bg={viewMode === 'grid' ? 'green.600' : 'gray.800'}
              >
                Miniaturas
              </Button>
              <Button
                size="xs"
                onClick={() => setViewMode('table')}
                bg={viewMode === 'table' ? 'green.600' : 'gray.800'}
              >
                Tabela
              </Button>
            </HStack>

            <Button
              size="sm"
              bg="green.600"
              _hover={{ bg: 'green.500' }}
              onClick={handleDeleteAlbum}
            >
              Excluir Álbum
            </Button>
          </VStack>
        </HStack>

        <Box
          bg="gray.900"
          p={6}
          borderRadius="lg"
          mb={10}
          border="1px solid"
          borderColor="green.900"
        >
          <form onSubmit={handleUpload}>
            <SimpleGrid columns={{ base: 1, md: 4 }} gap={4}>
              <Input
                placeholder="Título da foto"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                bg="gray.800"
                border="none"
              />

              <Input
                placeholder="Descrição da foto"
                value={photoDescription}
                onChange={(e) => setPhotoDescription(e.target.value)}
                bg="gray.800"
                border="none"
              />

              <Input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/gif"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                bg="gray.800"
                border="1px solid"
                borderColor="green.900"
                p={1}
                cursor="pointer"
                _file={{
                  bg: 'green.600',
                  border: 'none',
                  borderRadius: 'sm',
                  color: 'white',
                  px: 4,
                  py: 1,
                  mr: 4,
                  cursor: 'pointer',
                  _hover: { bg: 'green.500' },
                }}
              />

              <Button type="submit" bg="green.600" _hover={{ bg: 'green.500' }}>
                Enviar Foto
              </Button>
            </SimpleGrid>
          </form>
        </Box>

        {album.photos.length === 0 ? (
          <Text color="gray.400">Este álbum ainda não possui fotos.</Text>
        ) : viewMode === 'grid' ? (
          <SimpleGrid columns={{ base: 2, md: 4, lg: 5 }} gap={4}>
            {album.photos.map((photo) => (
              <Box
                key={photo.id}
                bg="gray.900"
                p={2}
                borderRadius="md"
                borderBottom="4px solid"
                borderColor={photo.dominantColor || 'green.500'}
              >
                <Image
                  src={`http://localhost:3001/${photo.url}`}
                  borderRadius="md"
                  h="180px"
                  w="100%"
                  objectFit="cover"
                />
                <Text mt={2} fontSize="sm" fontWeight="bold">
                  {photo.title}
                </Text>

                <Text fontSize="xs">
                  {photo.description || 'Sem descrição.'}
                </Text>

                <Text fontSize="xs" color="gray.400" mt={1}>
                  {formatDate(photo.acquisitionDate)}
                </Text>

                <Button
                  size="xs"
                  mt={2}
                  w="100%"
                  color={'red.400'}
                  onClick={() => handleDeletePhoto(photo.id)}
                >
                  Excluir
                </Button>
              </Box>
            ))}
          </SimpleGrid>
        ) : (
          <Box bg="gray.900" p={4} borderRadius="lg" overflowX="auto">
            <table style={{ width: '100%', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #2D3748' }}>
                  <th style={{ padding: '10px' }}>Foto</th>
                  <th>Título</th>
                  <th>Tamanho</th>
                  <th>Data de aquisição</th>
                  <th>Cor</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {album.photos.map((photo) => (
                  <tr
                    key={photo.id}
                    style={{ borderBottom: '1px solid #1A202C' }}
                  >
                    <td style={{ padding: '10px' }}>
                      <Image
                        src={`http://localhost:3001/${photo.url}`}
                        w="40px"
                        h="40px"
                        objectFit="cover"
                      />
                    </td>
                    <td>{photo.title}</td>
                    <td>{formatFileSize(photo.sizeInBytes)}</td>
                    <td>{formatDate(photo.acquisitionDate)}</td>
                    <td>
                      <Box
                        w="15px"
                        h="15px"
                        borderRadius="full"
                        bg={photo.dominantColor || 'gray.400'}
                      />
                    </td>
                    <td>
                      <Button
                        size="xs"
                        colorScheme="red"
                        onClick={() => handleDeletePhoto(photo.id)}
                      >
                        ❌
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Box>
        )}
      </Container>
    </Box>
  );
};
