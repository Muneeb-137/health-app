import React from "react";
import { TextInput, StyleSheet } from "react-native";

export interface Props {
  searchDeals: (searchTerm: string) => void;
  searchTerm?: string;
}

class SearchBar extends React.Component<Props> {
  state = {
    searchTerm: "",
  };

  handleChange = (searchTerm: string) => {
    this.setState({ searchTerm }, () => {
      this.props.searchDeals(this.state.searchTerm);
    });
  };

  render() {
    return (
      <TextInput
        placeholder="Search All Patients"
        style={styles.input}
        value={this.props.searchTerm}
        onChangeText={this.handleChange}
      />
    );
  }
}

const styles = StyleSheet.create({
  input: {
    height: 40,
    marginHorizontal: 16,
    borderColor: "black",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
  },
});

export default SearchBar;
