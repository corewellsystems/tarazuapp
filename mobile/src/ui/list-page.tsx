import { FlatList, RefreshControl, StyleSheet, View, type ListRenderItem } from "react-native";
import { colors, radius } from "~/theme";

type ListPageProps<Row> = {
  rows: Row[];
  rowKey: (row: Row) => string;
  renderRow: (row: Row, isFirst: boolean) => React.ReactElement;
  /** Above the rows: the numbers, the search box. */
  top: React.ReactElement;
  /** Instead of the rows when there are none. */
  empty: React.ReactElement;
  onRefresh: () => void;
  isLoading: boolean;
};

/** A long list in one white box. Only the rows on the screen are drawn, so it stays quick. */
export function ListPage<Row>({ rows, rowKey, renderRow, top, empty, onRefresh, isLoading }: ListPageProps<Row>) {
  const renderItem: ListRenderItem<Row> = ({ item, index }) => <View style={[styles.row, index === 0 && styles.first, index === rows.length - 1 && styles.last]}>{renderRow(item, index === 0)}</View>;
  return (
    <FlatList
      data={rows}
      keyExtractor={rowKey}
      renderItem={renderItem}
      ListHeaderComponent={<View style={styles.top}>{top}</View>}
      ListEmptyComponent={<View style={styles.empty}>{empty}</View>}
      contentContainerStyle={styles.all}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={isLoading} onRefresh={onRefresh} colors={[colors.ink]} />}
    />
  );
}

const styles = StyleSheet.create({
  all: { padding: 16, paddingBottom: 40 },
  top: { gap: 12, paddingBottom: 12 },
  row: { backgroundColor: colors.surface, borderStartWidth: 1, borderEndWidth: 1, borderColor: colors.line, overflow: "hidden" },
  first: { borderTopWidth: 1, borderTopStartRadius: radius.large, borderTopEndRadius: radius.large },
  last: { borderBottomWidth: 1, borderBottomStartRadius: radius.large, borderBottomEndRadius: radius.large },
  empty: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: radius.large },
});
