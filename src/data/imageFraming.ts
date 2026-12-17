export type ImageFitMode = 'cover' | 'contain-white' | 'contain-ambient';

export type ImageContainerVariant = 'default' | 'wide' | 'hero';

export interface ImageFramingRule {
  /** Modo padrão de preenchimento em quadros 4:3 / 1:1 */
  fitMode: ImageFitMode;
  /** Modo quando inserida em quadro muito largo (ex.: col-span-2 horizontal no desktop) */
  wideFitMode?: ImageFitMode;
  /** Classes estáticas Tailwind para posicionamento responsivo (mobile -> desktop) */
  positionClass: string;
  /** Posicionamento específico quando em quadro hero ou largo */
  widePositionClass?: string;
}

const IMAGE_FRAMING_RULES: Record<string, ImageFramingRule> = {
  '/assets/vidrovel/fachada-principal.jpg': {
    fitMode: 'cover',
    positionClass: 'object-[50%_16%] md:object-[50%_12%]',
    widePositionClass: 'object-[50%_14%]',
  },
  '/assets/vidrovel/fachada-rua.jpg': {
    fitMode: 'cover',
    positionClass: 'object-[50%_20%] md:object-[50%_18%]',
    widePositionClass: 'object-[50%_18%]',
  },
  '/assets/vidrovel/estoque-vidros.jpg': {
    fitMode: 'cover',
    positionClass: 'object-[56%_46%]',
  },
  '/assets/vidrovel/estoque-parabrisas.jpg': {
    fitMode: 'cover',
    positionClass: 'object-[50%_26%] md:object-[50%_24%]',
  },
  '/assets/vidrovel/estoque-vidros-laterais.jpg': {
    fitMode: 'cover',
    positionClass: 'object-[50%_22%] md:object-[50%_20%]',
  },
  '/assets/vidrovel/estoque-maquinas-pecas.jpg': {
    fitMode: 'cover',
    positionClass: 'object-[36%_44%] md:object-[38%_42%]',
  },
  '/assets/vidrovel/estoque-guarnicoes-quadros.jpg': {
    fitMode: 'cover',
    positionClass: 'object-[50%_36%] md:object-[50%_38%]',
  },
  '/assets/vidrovel/balcao-atendimento.jpg': {
    fitMode: 'cover',
    positionClass: 'object-[50%_15%] md:object-[50%_15%]',
  },
  '/assets/vidrovel/sala-espera.jpg': {
    fitMode: 'cover',
    positionClass: 'object-[50%_38%]',
  },
  '/assets/vidrovel/oficina-baia-troller.jpg': {
    fitMode: 'cover',
    positionClass: 'object-[55%_68%] md:object-[55%_68%]',
  },
  '/assets/vidrovel/oficina-porta-mecanismo.jpg': {
    fitMode: 'cover',
    positionClass: 'object-[46%_58%] md:object-[46%_62%]',
  },
  '/assets/vidrovel/oficina-atendimento-duster.jpg': {
    fitMode: 'cover',
    positionClass: 'object-[50%_58%] md:object-[50%_62%]',
  },
  '/assets/vidrovel/servico-instalacao-parabrisa.jpg': {
    fitMode: 'cover',
    wideFitMode: 'contain-ambient',
    positionClass: 'object-[50%_30%] md:object-[50%_30%]',
    widePositionClass: 'object-center',
  },
  '/assets/vidrovel/oficina-equipe-atendimento.jpg': {
    fitMode: 'cover',
    wideFitMode: 'contain-ambient',
    positionClass: 'object-[50%_40%] md:object-[50%_42%]',
    widePositionClass: 'object-center',
  },
  '/assets/vidrovel/produto-teto-hyundai.jpg': {
    fitMode: 'contain-white',
    wideFitMode: 'contain-white',
    positionClass: 'object-center',
  },
  '/assets/vidrovel/produto-teto-kia.jpg': {
    fitMode: 'contain-white',
    wideFitMode: 'contain-white',
    positionClass: 'object-center',
  },
  '/assets/vidrovel/produtos/aplique-mala-direito-onix-plus-1.jpg': {
    fitMode: 'contain-white',
    wideFitMode: 'contain-white',
    positionClass: 'object-center',
  },
  '/assets/vidrovel/produtos/aplique-mala-direito-onix-plus-2.jpg': {
    fitMode: 'contain-white',
    wideFitMode: 'contain-white',
    positionClass: 'object-center',
  },
  '/assets/vidrovel/produtos/aplique-mala-direito-onix-plus-3.jpg': {
    fitMode: 'contain-white',
    wideFitMode: 'contain-white',
    positionClass: 'object-center',
  },
  '/assets/vidrovel/produtos/aplique-mala-direito-onix-plus-4.jpg': {
    fitMode: 'contain-white',
    wideFitMode: 'contain-white',
    positionClass: 'object-center',
  },
  '/assets/vidrovel/produtos/cola-parabrisa-pu-excello-310ml-1.jpg': {
    fitMode: 'contain-ambient',
    wideFitMode: 'contain-ambient',
    positionClass: 'object-center',
  },
  '/assets/vidrovel/produtos/cola-parabrisa-pu-excello-310ml-2.jpg': {
    fitMode: 'contain-ambient',
    wideFitMode: 'contain-ambient',
    positionClass: 'object-center',
  },
  '/assets/vidrovel/produtos/cola-parabrisa-pu-excello-310ml-3.jpg': {
    fitMode: 'contain-ambient',
    wideFitMode: 'contain-ambient',
    positionClass: 'object-center',
  },
  '/assets/vidrovel/produtos/hb20-vigia-1.jpg': {
    fitMode: 'contain-white',
    wideFitMode: 'contain-white',
    positionClass: 'object-center',
  },
  '/assets/vidrovel/produtos/hb20-vigia-2.jpg': {
    fitMode: 'contain-white',
    wideFitMode: 'contain-white',
    positionClass: 'object-center',
  },
  '/assets/vidrovel/produtos/hb20-vigia-3.jpg': {
    fitMode: 'contain-white',
    wideFitMode: 'contain-white',
    positionClass: 'object-center',
  },
  '/assets/vidrovel/produtos/palio-economy-vigia-1.jpg': {
    fitMode: 'contain-white',
    wideFitMode: 'contain-white',
    positionClass: 'object-center',
  },
  '/assets/vidrovel/produtos/palio-economy-vigia-2.jpg': {
    fitMode: 'contain-white',
    wideFitMode: 'contain-white',
    positionClass: 'object-center',
  },
  '/assets/vidrovel/produtos/corsa-pickup-vigia-1.jpg': {
    fitMode: 'contain-white',
    wideFitMode: 'contain-white',
    positionClass: 'object-center',
  },
  '/assets/vidrovel/produtos/f1000-porta-dd-1.jpg': {
    fitMode: 'contain-white',
    wideFitMode: 'contain-white',
    positionClass: 'object-center',
  },
  '/assets/vidrovel/produtos/palio-janela-fixa-dir-1.jpg': {
    fitMode: 'contain-white',
    wideFitMode: 'contain-white',
    positionClass: 'object-center',
  },
  '/assets/vidrovel/produtos/palio-janela-fixa-dir-2.jpg': {
    fitMode: 'contain-white',
    wideFitMode: 'contain-white',
    positionClass: 'object-center',
  },
  '/assets/vidrovel/produtos/palio-janela-fixa-dir-3.jpg': {
    fitMode: 'contain-white',
    wideFitMode: 'contain-white',
    positionClass: 'object-center',
  },
  '/assets/vidrovel/produtos/celta-janela-fixa-1.jpg': {
    fitMode: 'contain-white',
    wideFitMode: 'contain-white',
    positionClass: 'object-center',
  },
  '/assets/vidrovel/produtos/corsa-retrovisor-interno-1.jpg': {
    fitMode: 'contain-white',
    wideFitMode: 'contain-white',
    positionClass: 'object-center',
  },
  '/assets/vidrovel/produtos/kangoo-farol-manual-1.jpg': {
    fitMode: 'contain-white',
    wideFitMode: 'contain-white',
    positionClass: 'object-center',
  },
  '/assets/vidrovel/produtos/kangoo-farol-manual-2.jpg': {
    fitMode: 'contain-white',
    wideFitMode: 'contain-white',
    positionClass: 'object-center',
  },
  '/assets/vidrovel/produtos/kangoo-farol-manual-3.jpg': {
    fitMode: 'contain-white',
    wideFitMode: 'contain-white',
    positionClass: 'object-center',
  },
  '/assets/vidrovel/produtos/tapete-borracha-4p-1.jpg': {
    fitMode: 'contain-white',
    wideFitMode: 'contain-white',
    positionClass: 'object-center',
  },
  '/assets/vidrovel/produtos/tapete-borracha-4p-2.jpg': {
    fitMode: 'contain-white',
    wideFitMode: 'contain-white',
    positionClass: 'object-center',
  },
  '/assets/vidrovel/produtos/tapete-borracha-4p-3.jpg': {
    fitMode: 'contain-white',
    wideFitMode: 'contain-white',
    positionClass: 'object-center',
  },
  '/assets/vidrovel/produtos/tapete-borracha-4p-4.jpg': {
    fitMode: 'contain-ambient',
    wideFitMode: 'contain-ambient',
    positionClass: 'object-center',
  },
  '/assets/vidrovel/produtos/fluido-radiador-onyx-1.jpg': {
    fitMode: 'contain-white',
    wideFitMode: 'contain-white',
    positionClass: 'object-center',
  },
  '/assets/vidrovel/produtos/fluido-radiador-onyx-2.jpg': {
    fitMode: 'contain-ambient',
    wideFitMode: 'contain-ambient',
    positionClass: 'object-center',
  },
  '/assets/vidrovel/produtos/silicone-onyx-100ml-1.jpg': {
    fitMode: 'contain-white',
    wideFitMode: 'contain-white',
    positionClass: 'object-center',
  },
  '/assets/vidrovel/produtos/silicone-onyx-100ml-2.jpg': {
    fitMode: 'contain-ambient',
    wideFitMode: 'contain-ambient',
    positionClass: 'object-center',
  },
  '/src/assets/images/service_crack_repair_1797124653971.jpg': {
    fitMode: 'cover',
    positionClass: 'object-[45%_46%]',
    widePositionClass: 'object-[45%_48%]',
  },
  '/src/assets/images/service_solar_film_1797124654377.jpg': {
    fitMode: 'cover',
    positionClass: 'object-[50%_45%]',
  },
  '/src/assets/images/service_window_regulator_1797124653578.jpg': {
    fitMode: 'cover',
    positionClass: 'object-center',
  },
  '/assets/vidrovel/servicos/instalacao-parabrisa-ventosas.jpg': {
    fitMode: 'cover',
    wideFitMode: 'cover',
    positionClass: 'object-[50%_46%]',
    widePositionClass: 'object-[50%_48%]',
  },
  '/assets/vidrovel/servicos/instalacao-retrovisor-porta-1.jpg': {
    fitMode: 'contain-ambient',
    wideFitMode: 'contain-ambient',
    positionClass: 'object-center',
  },
  '/assets/vidrovel/servicos/substituicao-retrovisor-porta-2.jpg': {
    fitMode: 'contain-ambient',
    wideFitMode: 'contain-ambient',
    positionClass: 'object-center',
  },
  '/assets/vidrovel/servicos/polimento-farol-execucao-1.jpg': {
    fitMode: 'cover',
    wideFitMode: 'cover',
    positionClass: 'object-[46%_48%]',
    widePositionClass: 'object-[48%_48%]',
  },
  '/assets/vidrovel/servicos/restauracao-farol-antes-depois.jpg': {
    fitMode: 'cover',
    wideFitMode: 'contain-ambient',
    positionClass: 'object-center',
    widePositionClass: 'object-center',
  },
  '/assets/vidrovel/servicos/vitrificacao-farol-antes-depois.jpg': {
    fitMode: 'contain-ambient',
    wideFitMode: 'contain-ambient',
    positionClass: 'object-center',
  },
  '/assets/vidrovel/servicos/polimento-farol-execucao-2.jpg': {
    fitMode: 'contain-ambient',
    wideFitMode: 'contain-ambient',
    positionClass: 'object-center',
  },
};

export interface ResolvedImageFraming {
  fitMode: ImageFitMode;
  positionClass: string;
}

export function resolveImageFraming(
  src?: string,
  variant: ImageContainerVariant = 'default',
  explicitPosition?: 'center' | 'top',
  explicitFit?: 'cover' | 'contain'
): ResolvedImageFraming {
  const rule = src ? IMAGE_FRAMING_RULES[src] : undefined;

  if (rule) {
    const resolvedFit =
      variant === 'wide' && rule.wideFitMode ? rule.wideFitMode : rule.fitMode;
    const resolvedPos =
      variant === 'wide' && rule.widePositionClass
        ? rule.widePositionClass
        : rule.positionClass;

    if (explicitFit === 'contain') {
      return {
        fitMode: resolvedFit === 'contain-white' ? 'contain-white' : 'contain-ambient',
        positionClass: 'object-center',
      };
    }

    return {
      fitMode: resolvedFit,
      positionClass: resolvedPos,
    };
  }

  return {
    fitMode: explicitFit === 'contain' ? 'contain-white' : 'cover',
    positionClass: explicitPosition === 'top' ? 'object-top' : 'object-center',
  };
}
