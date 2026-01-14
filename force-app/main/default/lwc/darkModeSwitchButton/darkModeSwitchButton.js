import { LightningElement, api } from 'lwc';

export default class DarkModeSwitchButton extends LightningElement {
    // 内部保持用の変数
    _themeSettings;

    @api
    get themeSettings() {
        return this._themeSettings;
    }

    set themeSettings(value) {
        this._themeSettings = value;
        
        // Settingが更新された際、まだ初期化前(isDark=false)でも
        // 本来ダークモードであるべきなら適用してあげる必要がある
        if (!this.isDark) {
            this.initializeDarkMode();
        }

        // 値が変更されたタイミングでテーマを再適用
        if (this.isDark) {
            this.applyTheme();
        }
    }

    isDark = false;

    connectedCallback() {
        this.initializeDarkMode();
        if (this.isDark) {
            this.applyTheme();
        }
    }

    initializeDarkMode() {
        // localStorage または OS設定の確認
        const savedTheme = localStorage.getItem('siteTheme');
        if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            this.isDark = true;
        }
    }

    handleToggleClick() {
        this.isDark = !this.isDark;
        this.applyTheme();
        localStorage.setItem('siteTheme', this.isDark ? 'dark' : 'light');
    }

    applyTheme() {
        const style = document.documentElement.style;
        // Getter経由で取得、なければ空オブジェクト
        let settings = this.themeSettings || {};
        
        if (typeof settings === 'string') {
            try {
                settings = JSON.parse(settings);
            } catch (e) {
                console.error('JSON Parse Error', e);
                settings = {};
            }
        }
        
        const darkVars = this.getCssVariableMap(settings);
        const darkKeys = Object.keys(darkVars);

        if (this.isDark) {
            // === ダークモード適用 ===
            darkKeys.forEach(key => {
                const val = darkVars[key];
                if (val) {
                    style.setProperty(key, val);
                } else {
                    style.removeProperty(key);
                }
            });
            this.injectOverrideStyles(settings);
        } else {
            // === ダークモード解除 ===
            darkKeys.forEach(key => {
                style.removeProperty(key);
            });
            
            // ライトモード変数の適用 (iconColorForegroundLightなど)
            const lightVars = this.getLightModeVars(settings);
            Object.keys(lightVars).forEach(key => {
                const val = lightVars[key];
                if (val) {
                    style.setProperty(key, val);
                } else {
                    style.removeProperty(key);
                }
            });

            // ライトモード変数の復元や強制スタイルの削除処理
            const overrideStyle = document.getElementById('dxforce-style-overrides');
            if (overrideStyle) overrideStyle.remove();
        }
    }

    getLightModeVars(s) {
        const val = s.iconColorForegroundLight;
        return {
            '--slds-c-icon-color-foreground': val,
            '--slds-c-icon-color-foreground-default': val,
            '--dxp-g-neutral-3': val
        };
    }

    // 設定オブジェクトのキーとCSS変数のマッピング
    getCssVariableMap(s) {
        return {
            // --- 基本 ---
            '--dxp-g-root': s.colorRoot,
            '--dxp-g-root-contrast': s.colorText,
            '--dxp-g-brand': s.colorBrand,
            '--dxp-g-brand-contrast': s.colorBrandContrast,
            '--slds-c-icon-color-foreground': s.iconColorForeground,
            '--slds-c-icon-color-foreground-default': s.iconColorForeground,
            '--dxp-g-neutral-3': s.iconColorForeground,

            // --- 追加分 ---
            '--dxp-c-record-list-column-header-background-color': s.recListHeaderBg,
            '--dxp-c-record-list-table-row-hover-color': s.recListRowHoverColor,
            '--slds-g-color-surface-container-1': s.flowSurfaceBg,
            '--slds-g-color-border-1': s.globalBorder,

            // --- テキスト ---
            '--dxp-s-text-heading-extra-large-color': s.textHead1,
            '--dxp-s-text-heading-large-color': s.textHead2,
            '--dxp-s-text-heading-medium-color': s.textHead3,
            '--dxp-s-text-heading-small-color': s.textHead4,
            '--dxp-s-text-heading-extra-small-color': s.textHead5,
            '--dxp-s-text-heading-extra-extra-small-color': s.textHead6,
            '--dxp-s-body-text-color': s.textBody,
            '--dxp-s-body-small-text-color': s.textBodySmall,

            // --- リンク ---
            '--dxp-s-link-text-color': s.linkText,
            '--dxp-s-link-text-color-hover': s.linkTextHover,

            // --- フォーム ---
            '--dxp-s-form-element-label-color': s.formLabel,
            '--dxp-s-form-element-placeholder-text-color': s.formPlaceholder,
            '--dxp-s-form-element-text-color': s.formInputText,
            '--dxp-s-form-element-text-color-focus': s.formInputTextFocus,
            '--dxp-s-form-element-color-background': s.formBg,
            '--dxp-s-form-element-color-background-active': s.formBgFocus,
            '--dxp-s-form-element-color-border': s.formBorder,
            '--dxp-s-form-element-color-border-focus': s.formBorderFocus,
            '--dxp-s-form-checkbox-color-background': s.checkBg,
            '--dxp-s-form-checkbox-color-background-checked': s.checkBgOn,
            '--dxp-s-form-checkbox-color-border': s.checkBorder,
            '--dxp-s-form-checkbox-color-border-checked': s.checkBorderOn,

            // --- ドロップダウン ---
            '--dxp-s-dropdown-text-color': s.dropText,
            '--dxp-s-dropdown-color-background': s.dropBg,
            '--dxp-s-dropdown-text-color-hover': s.dropTextHover,
            '--dxp-s-dropdown-color-background-hover': s.dropBgHover,
            '--dxp-s-dropdown-color-border': s.dropBorder,
            
            // ボタン: Primary
            '--dxp-s-button-color': s.btnPriBg,
            '--dxp-s-button-color-contrast': s.btnPriText,
            '--dxp-s-button-border-color': s.btnPriBorder,
            '--dxp-s-button-color-hover': s.btnPriBgHover,
            '--dxp-s-button-border-color-hover': s.btnPriBorderHover,
            '--dxp-s-button-color-hover-contrast': s.btnPriTextHover,
            '--dxp-s-button-color-focus': s.btnPriBgFocus,
            '--dxp-s-button-border-color-focus': s.btnPriBorderFocus,
            '--dxp-s-button-color-focus-contrast': s.btnPriTextFocus,
            
            // ボタン: Secondary
            '--dxp-s-secondary-button-color': s.btnSecBg,
            '--dxp-s-secondary-button-text-color': s.btnSecText,
            '--dxp-s-secondary-button-border-color': s.btnSecBorder,
            '--dxp-s-secondary-button-color-hover': s.btnSecBgHover,
            '--dxp-s-secondary-button-border-color-hover': s.btnSecBorderHover,
            '--dxp-s-secondary-button-text-color-hover': s.btnSecTextHover,
            '--dxp-s-secondary-button-color-focus': s.btnSecBgFocus,
            '--dxp-s-secondary-button-border-color-focus': s.btnSecBorderFocus,
            '--dxp-s-secondary-button-text-color-focus': s.btnSecTextFocus,

            // Button: Tertiary
            '--dxp-s-tertiary-button-color': s.btnTerBg,
            '--dxp-s-tertiary-button-border-color': s.btnTerBorder,
            '--dxp-s-tertiary-button-text-color': s.btnTerText,
            '--dxp-s-tertiary-button-color-hover': s.btnTerBgHover,
            '--dxp-s-tertiary-button-border-color-hover': s.btnTerBorderHover,
            '--dxp-s-tertiary-button-text-color-hover': s.btnTerTextHover,
            '--dxp-s-tertiary-button-color-focus': s.btnTerBgFocus,
            '--dxp-s-tertiary-button-border-color-focus': s.btnTerBorderFocus,
            '--dxp-s-tertiary-button-text-color-focus': s.btnTerTextFocus
        };
    }

    // CSS変数でカバーできない箇所の強制上書き
    injectOverrideStyles(s) {
        const existing = document.getElementById('dxforce-style-overrides');
        if (existing) existing.remove();

        const cssRules = [];
        if (s.formBg) {
            cssRules.push(`input { background-color: var(--dxp-s-form-element-color-background) !important; }`);
        }
        if (s.recListHeaderBg) {
            cssRules.push(`
                .record-list-table-wrapper, .forceListViewManagerHeader {
                    background-color: var(--dxp-c-record-list-column-header-background-color) !important;
                    --dxp-c-record-list-column-header-background-color: ${s.recListHeaderBg} !important;
                }
            `);
        }
        if (s.recListRowHoverColor) {
            cssRules.push(`
                tr:hover > td, tr:hover > th, .slds-table tbody tr:hover > td, .slds-table tbody tr:hover > th {
                    background-color: ${s.recListRowHoverColor} !important;
                    --dxp-c-record-list-table-row-hover-color: ${s.recListRowHoverColor} !important;
                }
            `);
        }
        if (s.colorRoot) {
            cssRules.push(`
                html, body {
                    background-color: var(--dxp-g-root) !important;
                }
                body { min-height: 100vh !important; }

                /* LWR Section/Column Palette Overrides */
                community_layout-section.comm-section-container,
                community_layout-column {
                    background-color: var(--dxp-g-root) !important;
                    color: var(--dxp-g-root-contrast) !important;
                    --dxp-g-root: ${s.colorRoot} !important;
                    --dxp-g-root-contrast: ${s.colorText} !important;
                    --dxp-g-brand: ${s.colorBrand} !important;
                    --dxp-g-brand-contrast: ${s.colorBrandContrast} !important;
                }
            `);
        }

        if (cssRules.length > 0) {
            const styleTag = document.createElement('style');
            styleTag.id = 'dxforce-style-overrides';
            styleTag.textContent = cssRules.join('\n');
            document.head.appendChild(styleTag);
        }
    }
}