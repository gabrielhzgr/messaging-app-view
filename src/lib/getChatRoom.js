function getChatRoom(id1, id2) {
  return [id1, id2].sort().join("||");
}

export default getChatRoom;
