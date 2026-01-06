import { LightningElement, api } from 'lwc';

export default class RemovableColorPicker extends LightningElement {
    @api label; 
    @api value;

    /**
     * 値が設定されているか（バッジ表示用）
     * null, undefined, 空文字以外なら true
     */
    get hasValue() {
        return this.value != null && this.value !== '';
    }

    /**
     * カラーピッカーに渡す値
     * 余計なデフォルト値を設定せず、nullならnullを渡します。
     * (lightning-input type="color" は null を受け取るとブラウザ標準の色を表示しますが、
     * hasValueがfalseなので「デフォルト」バッジが表示され、区別がつきます)
     */
    get pickerValue() {
        return this.value;
    }

    handleChange(event) {
        // 値が空文字の場合は null として扱う
        const val = event.target.value;
        this.dispatchChange(val === '' ? null : val);
    }

    handleClear() {
        this.dispatchChange(null);
    }

    dispatchChange(val) {
        // 標準仕様: 'valuechange' イベントで { value: newValue } を送る
        this.dispatchEvent(new CustomEvent('valuechange', {
            bubbles: true,
            composed: true,
            detail: { value: val }
        }));
    }
}