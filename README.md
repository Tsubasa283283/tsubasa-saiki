# 河合翼再起物語

> 落ち込んでも、自己嫌悪しても、今日もう一度立ち上がる。  
> 小さな行動を、再起の証拠として積み上げる。

---

## アプリ概要

「河合翼再起物語」は、日々の小さな行動・努力・挑戦を記録しながら  
「自分はちゃんと前に進んでいる」と実感するためのスマホ向けWebアプリです。

**完全無料・サーバー不要・localStorageで動作します。**

---

## 機能一覧

| 機能 | 内容 |
|------|------|
| 今日の再起ログ | できたこと・頑張り度・メモを記録 |
| 肯定メッセージ | 記録するたびにランダムで励ましの言葉を表示 |
| 挑戦中リスト | 今向き合っている勉強・習慣を管理 |
| 不安メモ | 不安を書き出して扱いやすくする |
| 自己肯定ページ | 強み・実績・嬉しかった言葉を登録 |
| 記録一覧 | 全ログを日付順に確認・編集・削除 |
| エクスポート | 全データをJSONでダウンロード |
| インポート | JSONファイルからデータを復元 |

---

## ローカルで開く方法

1. このフォルダをダウンロード（またはclone）
2. `index.html` をダブルクリック → ブラウザで開く

それだけです。インターネット接続不要で動作します。

---

## GitHub Pagesで公開する方法

### 手順1: GitHubにリポジトリを作成する

1. [github.com](https://github.com) にログイン
2. 右上の「+」→「New repository」
3. Repository name: `kawai-tsubasa-saiki`（任意）
4. Public を選択
5. 「Create repository」をクリック

### 手順2: ファイルをアップロードする

**方法A: ブラウザからアップロード（初心者向け・推奨）**

1. 作成したリポジトリのページを開く
2. 「uploading an existing file」をクリック
3. 以下の4ファイルをドラッグ&ドロップ：
   - `index.html`
   - `style.css`
   - `script.js`
   - `README.md`
4. 「Commit changes」をクリック

**方法B: git コマンドを使う場合**

```bash
git init
git add .
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/あなたのユーザー名/kawai-tsubasa-saiki.git
git push -u origin main
```

### 手順3: GitHub Pages を有効にする

1. リポジトリの「Settings」タブを開く
2. 左メニューから「Pages」を選択
3. Source: 「Deploy from a branch」を選択
4. Branch: `main` / `/ (root)` を選択
5. 「Save」をクリック
6. 数分待つと `https://あなたのユーザー名.github.io/kawai-tsubasa-saiki/` で公開される

---

## カスタマイズの場所

### 色を変えたい場合 → `style.css` の冒頭

```css
:root {
  --bg-primary:  #080c18;   /* ← 背景色 */
  --bg-card:     #111d35;   /* ← カードの背景色 */
  --gold:        #d4af37;   /* ← メインのゴールド色 */
  --text-primary: #e8edf5;  /* ← 本文テキスト色 */
}
```

### 肯定メッセージを変えたい場合 → `script.js` の冒頭

```javascript
const AFFIRMATIONS = [
  '今日の一歩は、ちゃんと未来のつばさを救っている。',
  // ← ここにメッセージを追加・編集
];
```

### 不安メモの励ましメッセージを変えたい場合 → `script.js`

```javascript
const ANXIETY_MSGS = [
  '書き出せた時点で、もう不安に飲まれっぱなしではない。',
  // ← ここを編集
];
```

### アプリ名・サブタイトルを変えたい場合 → `index.html`

```html
<h1 class="app-title">河合翼再起物語</h1>
<p class="app-subtitle">今日の一歩が、再起の証拠になる。</p>
```

---

## データについて

- すべてのデータはブラウザの `localStorage` に保存されます
- ブラウザのキャッシュ削除・プライベートモードでは消えることがあります
- **定期的にエクスポートボタンでJSONファイルとして保存することを推奨します**
- 機種変更・ブラウザ変更時はインポート機能で復元できます

---

## ファイル構成

```
kawai-tsubasa-saiki/
├── index.html   ← アプリ本体（HTML構造）
├── style.css    ← デザイン・レイアウト
├── script.js    ← 全機能のロジック
└── README.md    ← このファイル
```

---

つばさは、まだ終わってない。
