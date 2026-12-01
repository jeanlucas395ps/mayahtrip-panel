import { createFeature, createReducer, on } from '@ngrx/store';
import { lerLocaleArmazenado, type Locale } from '../../i18n/locale.model';
import { UiActions } from './ui.actions';

export interface UiState {
  locale: Locale;
}

const estadoInicial: UiState = {
  locale: lerLocaleArmazenado(),
};

export const uiFeature = createFeature({
  name: 'ui',
  reducer: createReducer(
    estadoInicial,
    on(UiActions.idiomaDefinido, (estado, { locale }): UiState => ({ ...estado, locale })),
  ),
});

export const { selectLocale } = uiFeature;
