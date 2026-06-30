# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- 日本を舞台にしたターン制戦争シミュレーションゲーム「日本三國シミュレーション」のプロトタイプ基盤を実装
  - 勢力選択画面（大和、武凰、聖夷から選択可能）を追加
  - Canvasを使用した本州・四国の拠点接続型マップの描画システムを追加
  - 人口、食糧、兵力を用いたターン終了時の収穫・餓死・徴兵などの基本シミュレーションロジックを実装
  - 拠点間での兵力移動（自軍間の輸送および他軍への攻撃・制圧）機能を追加
  - 北海道および九州エリアを将来拡張用のロック表示としてマップ上に追加
  - 戦況の履歴をリアルタイムで出力するダークログコンソールを実装

### Changed
- 各勢力のテーマカラーを変更（大和を青色、聖夷を黄色、武凰を赤色に調整）

### Fixed
