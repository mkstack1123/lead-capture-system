import React, { useState } from 'react';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import {
  Container,
  Paper,
  Title,
  Text,
  TextInput,
  Textarea,
  Button,
  Group,
  Stack,
  Card,
  Badge,
  Alert,
  Loader,
  Divider,
  Box,
  Grid,
  ThemeIcon,
  Anchor,
  Space,
} from '@mantine/core';
import { Autocomplete } from '@mantine/core';
import { IconCheck, IconAlertCircle, IconMapPin, IconPhone, IconMail, IconBuilding, IconRefresh, IconUserCheck } from '@tabler/icons-react';
import { citiesApi, leadsApi } from '../services/api';
import { CreateLeadRequest, City, BrokerOffice, CreateLeadResponse, AssignBrokerResponse } from '../types';

interface LeadFormProps {
  onSuccess?: (data: CreateLeadResponse) => void;
}

export const LeadForm: React.FC<LeadFormProps> = ({ onSuccess }) => {
  // State
  const [cities, setCities] = useState<City[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<CreateLeadResponse | null>(null);
  const [selectedCity, setSelectedCity] = useState<City | null>(null);
  const [selectedBroker, setSelectedBroker] = useState<BrokerOffice | null>(null);
  const [assigning, setAssigning] = useState(false);
  const [assignmentResult, setAssignmentResult] = useState<AssignBrokerResponse | null>(null);

  // Form configuration
  const form = useForm<CreateLeadRequest>({
    initialValues: {
      full_name: '',
      phone: '',
      email: '',
      city: '',
      comment: '',
    },
    validate: {
      full_name: (value) => (value.length < 2 ? 'Name must be at least 2 characters' : null),
      phone: (value) => {
        // Norwegian phone number validation: +47 XXXX XXXX (8 digits total, first digit 2-9)
        const norwegianPhoneRegex = /^(\+47\s?)?([2-9]\d{7})$/;
        return !norwegianPhoneRegex.test(value) ? 'Please enter a valid Norwegian phone number (+47 XXXX XXXX)' : null;
      },
      email: (value) => (/^\S+@\S+$/.test(value) ? null : 'Invalid email'),
      city: (value) => (value.length < 2 ? 'Please select a city' : null),
    },
  });

  // City search functionality
  const handleCitySearch = async (query: string) => {
    if (query.length < 1) {
      setCities([]);
      return;
    }

    try {
      const results = await citiesApi.search(query);
      setCities([...results]);
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to search cities',
        color: 'red',
        icon: <IconAlertCircle size={16} />,
      });
    }
  };

  // Form submission
  const handleSubmit = async (values: CreateLeadRequest) => {
    setSubmitting(true);
    try {
      const response = await leadsApi.create(values);
      setResult(response);
      notifications.show({
        title: 'Success!',
        message: 'Your lead has been submitted successfully',
        color: 'green',
        icon: <IconCheck size={16} />,
      });
      onSuccess?.(response);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error && 'response' in error 
        ? (error as { response?: { data?: { message?: string } } }).response?.data?.message 
        : 'Failed to submit lead';
      
      notifications.show({
        title: 'Error',
        message: errorMessage,
        color: 'red',
        icon: <IconAlertCircle size={16} />,
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Phone number formatting for Norwegian numbers
  const formatPhoneNumber = (phone: string) => {
    const cleaned = phone.replace(/[^\d+]/g, '');
    
    if (cleaned.startsWith('+47')) {
      const number = cleaned.substring(3);
      return `+47 ${number}`;
    }
    if (cleaned.startsWith('0047')) {
      const number = cleaned.substring(4);
      return `+47 ${number}`;
    }
    if (cleaned.startsWith('47') && cleaned.length >= 10) {
      const number = cleaned.substring(2);
      return `+47 ${number}`;
    }
    if (/^\d{8}$/.test(cleaned)) return `+47 ${cleaned}`;
    if (/^[49]\d{9}$/.test(cleaned)) {
      const number = cleaned.substring(1);
      return `+47 ${number}`;
    }
    
    return phone;
  };

  // City options for autocomplete
  const getCityOptions = () => {
    const allCities = [...cities];
    
    if (selectedCity && !allCities.some(city => city.name === selectedCity.name)) {
      allCities.unshift(selectedCity);
    }
    
    return allCities
      .filter((city, index, self) => 
        index === self.findIndex(c => c.name === city.name)
      )
      .map(city => ({
        value: city.name,
        label: `${city.name}${city.population ? ` (${city.population.toLocaleString()})` : ''}`,
      }));
  };

  // Broker assignment functionality
  const handleBrokerAssignment = async (brokerOffice: BrokerOffice) => {
    if (!result?.lead?.id) return;
    
    setAssigning(true);
    try {
      const assignmentResponse = await leadsApi.assignBroker(result.lead.id, brokerOffice.id);
      setAssignmentResult(assignmentResponse);
      setSelectedBroker(brokerOffice);
      
      notifications.show({
        title: 'Broker Assigned!',
        message: `Lead successfully assigned to ${brokerOffice.name}`,
        color: 'green',
        icon: <IconUserCheck size={16} />,
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to assign broker';
      notifications.show({
        title: 'Assignment Failed',
        message: errorMessage,
        color: 'red',
        icon: <IconAlertCircle size={16} />,
      });
    } finally {
      setAssigning(false);
    }
  };

  if (result) {
    return (
      <Container size="xl" py="xl">
        <Paper shadow="xl" radius="lg" p="xl">
          <Stack gap="xl">
            {/* Success Message */}
            <Alert
              icon={<IconCheck size={16} />}
              title="Lead Submitted Successfully!"
              color="green"
              variant="light"
            >
              Thank you for your interest in Norwegian real estate. We've found the best broker offices for you.
            </Alert>

            {/* Selected City */}
            <Card withBorder radius="md" p="md">
              <Group>
                <ThemeIcon color="blue" variant="light" size="lg">
                  <IconMapPin size={20} />
                </ThemeIcon>
                <Box>
                  <Title order={3} c="blue">Selected City: {result.city.name}</Title>
                  <Text size="sm" c="dimmed">
                    Population: {result.city.population?.toLocaleString() || 'N/A'}
                  </Text>
                </Box>
              </Group>
            </Card>

            {/* Broker Assignment Success */}
            {assignmentResult && (
              <Alert
                icon={<IconUserCheck size={16} />}
                title="Broker Successfully Assigned!"
                color="green"
                variant="light"
              >
                Your lead has been assigned to <strong>{assignmentResult.broker_office.name}</strong>. 
                They will contact you shortly at {result.lead.email} or {result.lead.phone}.
              </Alert>
            )}

            <Divider />

            {/* Broker Offices */}
            <Box>
              <Group mb="md">
                <ThemeIcon c="gray" variant="light" size="lg">
                  <IconBuilding size={20} />
                </ThemeIcon>
                <Box>
                  <Title order={3}>Recommended Broker Offices</Title>
                  <Text size="sm" c="dimmed">
                    {result.has_local_offices 
                      ? `${result.total_offices} local office${result.total_offices === 1 ? '' : 's'} found in ${result.city.name}`
                      : `No local offices in ${result.city.name} - showing ${result.total_offices} offices nationwide (within ${result.search_radius} km)`
                    }
                  </Text>
                </Box>
              </Group>

              {result.broker_offices.length > 0 ? (
                <Grid>
                  {result.broker_offices.map((office: BrokerOffice) => (
                    <Grid.Col span={{ base: 12, md: 6, lg: 4 }} key={office.id}>
                      <Card 
                        withBorder 
                        radius="md" 
                        p="md" 
                        h="100%"
                        style={{
                          borderColor: selectedBroker?.id === office.id ? 'var(--mantine-color-blue-6)' : undefined,
                          backgroundColor: selectedBroker?.id === office.id ? 'var(--mantine-color-blue-0)' : undefined,
                        }}
                      >
                        <Stack gap="sm">
                          <Group justify="space-between" align="flex-start">
                            <Title order={4} size="h5">{office.name}</Title>
                            <Group gap="xs">
                              {result.has_local_offices ? (
                                <Badge color="green" variant="light">
                                  Local
                                </Badge>
                              ) : (
                                <Badge color="orange" variant="light">
                                  {office.distance ? `${office.distance.toFixed(1)} km` : 'National'}
                                </Badge>
                              )}
                              {selectedBroker?.id === office.id && (
                                <Badge color="blue" variant="filled">
                                  Selected
                                </Badge>
                              )}
                            </Group>
                          </Group>
                          
                          <Stack gap="xs">
                            {office.address && (
                              <Group gap="xs">
                                <IconMapPin size={16} color="gray" />
                                <Text size="sm" c="dimmed">{office.address}</Text>
                              </Group>
                            )}
                            {office.phone && (
                              <Group gap="xs">
                                <IconPhone size={16} color="gray" />
                                <Text size="sm" c="dimmed">{office.phone}</Text>
                              </Group>
                            )}
                            {office.email && (
                              <Group gap="xs">
                                <IconMail size={16} color="gray" />
                                <Anchor href={`mailto:${office.email}`} size="sm">
                                  {office.email}
                                </Anchor>
                              </Group>
                            )}
                          </Stack>

                          <Button
                            variant={selectedBroker?.id === office.id ? "filled" : "outline"}
                            color="blue"
                            fullWidth
                            size="sm"
                            loading={assigning}
                            disabled={assigning || selectedBroker?.id === office.id}
                            leftSection={<IconUserCheck size={16} />}
                            onClick={() => handleBrokerAssignment(office)}
                          >
                            {selectedBroker?.id === office.id ? 'Assigned' : 'Select This Broker'}
                          </Button>
                        </Stack>
                      </Card>
                    </Grid.Col>
                  ))}
                </Grid>
              ) : (
                <Alert
                  icon={<IconAlertCircle size={16} />}
                  title="No Broker Offices Found"
                  color="yellow"
                  variant="light"
                >
                  We couldn't find any broker offices in your selected city. Please try a different city or contact us directly for assistance.
                </Alert>
              )}

              {/* Search Summary */}
              {result.broker_offices.length > 0 && (
                <Card withBorder radius="md" p="md" mt="md" bg="gray.0">
                  <Group justify="space-between">
                    <Text size="sm" c="dimmed">
                      Search completed
                    </Text>
                    <Group gap="lg">
                      <Text size="sm" fw={500}>
                        {result.total_offices} office{result.total_offices === 1 ? '' : 's'} found
                      </Text>
                      {!result.has_local_offices && (
                        <Text size="sm" c="dimmed">
                          within {result.search_radius} km radius
                        </Text>
                      )}
                    </Group>
                  </Group>
                </Card>
              )}

              <Space h="md" />
              <Button
                variant="outline"
                fullWidth
                leftSection={<IconRefresh size={16} />}
                onClick={() => {
                  setResult(null);
                  form.reset();
                  setSelectedCity(null);
                  setCities([]);
                  setSelectedBroker(null);
                  setAssignmentResult(null);
                }}
              >
                Submit Another Lead
              </Button>
            </Box>
          </Stack>
        </Paper>
      </Container>
    );
  }

  return (
    <Container size="md" py="xl">
      <Paper shadow="xl" radius="lg" p="xl">
        <Stack gap="xl">
          {/* Header */}
          <Box ta="center">
            <Title order={1} size="h1" mb="md">
              Find Your Perfect Norwegian Home
            </Title>
            <Text size="lg" c="dimmed" maw={600} mx="auto">
              Connect with local real estate experts who understand the Norwegian market
            </Text>
          </Box>

          {/* Form */}
          <form onSubmit={form.onSubmit(handleSubmit)}>
            <Stack gap="md">
              {/* Full Name */}
              <TextInput
                label="Full Name"
                placeholder="Enter your full name"
                required
                {...form.getInputProps('full_name')}
                size="md"
              />

              {/* Phone Number */}
              <TextInput
                label="Phone Number"
                placeholder="+47 41234567"
                required
                {...form.getInputProps('phone')}
                onChange={(event) => {
                  const formatted = formatPhoneNumber(event.currentTarget.value);
                  form.setFieldValue('phone', formatted);
                }}
                size="md"
              />

              {/* Email */}
              <TextInput
                label="Email Address"
                placeholder="your.email@example.com"
                type="email"
                required
                {...form.getInputProps('email')}
                size="md"
              />

              {/* City */}
              <Autocomplete
                label="City"
                placeholder="Search for a Norwegian city"
                required
                data={getCityOptions()}
                value={form.values.city}
                onChange={(value) => {
                  // Extract just the city name if it contains population data
                  const cityName = value?.includes('(') ? value.split('(')[0]?.trim() || '' : value || '';
                  form.setFieldValue('city', cityName);
                  handleCitySearch(cityName);
                }}
                onFocus={() => {
                  if (cities.length === 0) {
                    handleCitySearch('');
                  }
                }}
                size="md"
              />

              {/* Comments */}
              <Textarea
                label="Comments (Optional)"
                placeholder="Tell us about your dream home, budget, or any specific requirements..."
                rows={3}
                {...form.getInputProps('comment')}
                size="md"
              />

              {/* Submit Button */}
              <Button
                type="submit"
                size="lg"
                fullWidth
                loading={submitting}
                leftSection={submitting ? <Loader size="sm" /> : undefined}
                disabled={submitting}
              >
                {submitting ? 'Finding Your Broker...' : 'Find My Broker'}
              </Button>
            </Stack>
          </form>
        </Stack>
      </Paper>
    </Container>
  );
};