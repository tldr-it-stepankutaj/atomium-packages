// @ts-nocheck
import { Directory } from 'atomium';

export default async function(goalPath) {
  if (goalPath) {
    return atomium.project.repositoryForDirectory(new Directory(goalPath));
  }
  return null;
}
