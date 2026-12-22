#!/bin/sh

set -e
set -u

# Fetch fresh test data required by src/lib/db/adapter.spec.ts

echo "Downloading Card Cycle data..."
curl -g 'https://api.netrunnerdb.com/api/v3/public/card_cycles?page[size]=1000' \
  | gzip -9 > test-data/card_cycles.json.gz

echo "Downloading Card Pool data..."
curl -g 'https://api.netrunnerdb.com/api/v3/public/card_pools?page[size]=1000' \
  | gzip -9 > test-data/card_pools.json.gz

echo "Downloading Card Set data..."
curl -g 'https://api.netrunnerdb.com/api/v3/public/card_sets?page[size]=1000' \
  | gzip -9 > test-data/card_sets.json.gz

echo "Downloading Card Set Type data..."
curl -g 'https://api.netrunnerdb.com/api/v3/public/card_set_types?page[size]=1000' \
  | gzip -9 > test-data/card_set_types.json.gz

echo "Downloading Card Subtypes data..."
curl -g 'https://api.netrunnerdb.com/api/v3/public/card_subtypes?page[size]=1000' \
  | gzip -9 > test-data/card_subtypes.json.gz

echo "Downloading Card Types data..."
curl -g 'https://api.netrunnerdb.com/api/v3/public/card_types?page[size]=1000' \
  | gzip -9 > test-data/card_types.json.gz

echo "Downloading Card data..."
curl -g 'https://api.netrunnerdb.com/api/v3/public/cards?page[size]=5000' \
  | gzip -9 > test-data/cards.json.gz

echo "Downloading Faction data..."
curl -g 'https://api.netrunnerdb.com/api/v3/public/factions?page[size]=1000' \
  | gzip -9 > test-data/factions.json.gz

echo "Downloading Format data..."
curl -g 'https://api.netrunnerdb.com/api/v3/public/formats?page[size]=1000' \
  | gzip -9 > test-data/formats.json.gz

echo "Downloading Illustrator data..."
curl -g 'https://api.netrunnerdb.com/api/v3/public/illustrators?page[size]=1000' \
  | gzip -9 > test-data/illustrators.json.gz

echo "Downloading Printing data..."
curl -g 'https://api.netrunnerdb.com/api/v3/public/printings?page[size]=5000' \
  | gzip -9 > test-data/printings.json.gz

echo "Downloading Restriction data..."
curl -g 'https://api.netrunnerdb.com/api/v3/public/restrictions?page[size]=1000' \
  | gzip -9 > test-data/restrictions.json.gz

echo "Downloading Side data..."
curl -g 'https://api.netrunnerdb.com/api/v3/public/sides?page[size]=1000' \
  | gzip -9 > test-data/sides.json.gz

echo "Downloading Snapshot data..."
curl -g 'https://api.netrunnerdb.com/api/v3/public/snapshots?page[size]=1000' \
  | gzip -9 > test-data/snapshots.json.gz

echo "Downloading latest published database from NetrunnerDB..."
DB_URL=$(curl https://api.netrunnerdb.com/api/v3/public/published_databases 2>/dev/null \
	| jq '.data[0].attributes.url' | sed 's/"//g')

curl -o netrunnerdb.sqlite3.gz $DB_URL

echo "Fetched all data."
ls -lh test-data/
