import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { ShaderCanvas, ShaderCarousel, shaderList, shaders } from '../index';

describe('ShaderCanvas', () => {
  it('renders with default params', () => {
    render(<ShaderCanvas effect={shaders.plasma} width={200} height={120} />);
  });
});

describe('ShaderCarousel', () => {
  it('renders a card per effect with the default caption', () => {
    render(<ShaderCarousel />);
    for (const effect of shaderList) {
      expect(screen.getByLabelText(`${effect.name} shader`)).toBeTruthy();
      expect(screen.getByText(effect.tagline)).toBeTruthy();
    }
  });

  it('calls haptics then onSelect when a card is tapped', () => {
    const calls: string[] = [];
    const onSelect = jest.fn(() => calls.push('select'));
    render(
      <ShaderCarousel
        data={[shaders.metaballs]}
        haptics={(event) => calls.push(`haptics:${event}`)}
        onSelect={onSelect}
        renderItem={({ item }) => <Text>{item.id}</Text>}
      />
    );
    expect(screen.getByText('metaballs')).toBeTruthy();
    fireEvent.press(screen.getByLabelText('Metaballs shader'));
    expect(onSelect).toHaveBeenCalledWith(shaders.metaballs, 0);
    expect(calls).toEqual(['haptics:select', 'select']);
  });
});
