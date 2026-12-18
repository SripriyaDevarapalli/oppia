// Copyright 2026 The Oppia Authors. All Rights Reserved.
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//      http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS-IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

/**
 * @fileoverview Acceptance test from E2E Migration Doc
 * https://docs.google.com/spreadsheets/d/1DIZ0_Gmf9uhjTbhuDpA495PTjYZW9ZE97r6urS-iXwg/edit?gid=888982708#gid=888982708&range=A154:A156
 *
 * CC.1. Create a collection
 */

import {test} from '@playwright/test';
import {UserFactory} from '../../utilities/common/user-factory';
import testConstants from '../../utilities/common/test-constants';
import {ExplorationEditor} from '../../utilities/user/exploration-editor';
import {CollectionEditor} from '../../utilities/user/collection-editor';
import {LoggedOutUser} from '../../utilities/user/logged-out-user';
import {LoggedInUser} from '../../utilities/user/logged-in-user';

const ROLES = testConstants.Roles;

test.describe('Collection Creator', function () {
  test.describe.configure({mode: 'serial'});

  // TODO(#26642): Enable mobile testing once Save Draft is accessible.
  test.skip(
    process.env.MOBILE === 'true',
    'Collection editor Save Draft is not visible on mobile (#26642).'
  );

  let collectionEditor: CollectionEditor & ExplorationEditor & LoggedInUser;
  let explorationCreator: ExplorationEditor;
  let loggedOutUser: LoggedOutUser;
  let firstExplorationId: string;
  let secondExplorationId: string;
  let thirdExplorationId: string;

  test.beforeAll(async function ({browser}) {
    // Create Users.
    explorationCreator = await UserFactory.createNewUser(
      'explorationCreator',
      'exploration_creator@example.com',
      browser
    );
    collectionEditor = await UserFactory.createNewUser(
      'collectionEditor',
      'collection_editor@example.com',
      browser,
      [ROLES.COLLECTION_EDITOR]
    );
    loggedOutUser = await UserFactory.createLoggedOutUser(browser);

    // Create 3 explorations: Positive Numbers, Negative Numbers, Whole Numbers.
    await explorationCreator.navigateToCreatorDashboardPage();
    await explorationCreator.navigateToExplorationEditorFromCreatorDashboard();
    await explorationCreator.dismissWelcomeModal();
    await explorationCreator.updateCardContent('Positive Numbers Content');
    await explorationCreator.addInteraction('End Exploration');
    await explorationCreator.saveExplorationDraft();
    firstExplorationId =
      await explorationCreator.publishExplorationWithMetadata(
        'Positive Numbers',
        'Exploration about positive numbers.',
        'Algebra'
      );

    await explorationCreator.navigateToCreatorDashboardPage();
    await explorationCreator.navigateToExplorationEditorFromCreatorDashboard();
    await explorationCreator.updateCardContent('Negative Numbers Content');
    await explorationCreator.addInteraction('End Exploration');
    await explorationCreator.saveExplorationDraft();
    secondExplorationId =
      await explorationCreator.publishExplorationWithMetadata(
        'Negative Numbers',
        'Exploration about negative numbers.',
        'Algebra'
      );

    await explorationCreator.navigateToCreatorDashboardPage();
    await explorationCreator.navigateToExplorationEditorFromCreatorDashboard();
    await explorationCreator.updateCardContent('Whole Numbers Content');
    await explorationCreator.addInteraction('End Exploration');
    await explorationCreator.saveExplorationDraft();
    thirdExplorationId =
      await explorationCreator.publishExplorationWithMetadata(
        'Whole Numbers',
        'Exploration about whole numbers.',
        'Algebra'
      );

    await UserFactory.closeBrowserForUser(explorationCreator);
  });

  test('should be able to create a collection and add explorations', async function () {
    // Navigate to creator dashboard and create a new collection.
    await collectionEditor.navigateToCreatorDashboardUsingProfileDropdown();
    await collectionEditor.createACollection();

    await collectionEditor.expectToBeOnCollectionEditorPage();
    await collectionEditor.expectAddExplorationInputToBeVisible();
    await collectionEditor.expectCollectionEditorToBeEmpty();
    await collectionEditor.expectScreenshotToMatch('emptyCollectionEditor');

    // Add Positive Numbers exploration.
    await collectionEditor.addExistingExploration(firstExplorationId);

    await collectionEditor.expectNodeToBeVisible('Positive Numbers');
    await collectionEditor.expectMoveLeftArrow(0, false);
    await collectionEditor.expectMoveRightArrow(0, false);

    // Add remaining explorations.
    await collectionEditor.addExistingExploration(secondExplorationId);
    await collectionEditor.addExistingExploration(thirdExplorationId);

    await collectionEditor.expectNodesInOrder([
      'Positive Numbers',
      'Negative Numbers',
      'Whole Numbers',
    ]);

    await collectionEditor.expectMoveRightArrow(0, true);

    await collectionEditor.expectMoveLeftArrow(1, true);
    await collectionEditor.expectMoveRightArrow(1, true);

    await collectionEditor.expectMoveLeftArrow(2, true);

    // Shift Positive Numbers to the right.
    await collectionEditor.shiftNodeRight(0);

    await collectionEditor.expectNodesInOrder([
      'Negative Numbers',
      'Positive Numbers',
      'Whole Numbers',
    ]);

    // Delete node Negative Numbers (now at index 0 after shift).
    await collectionEditor.deleteNode(0);

    await collectionEditor.expectNodeNotVisible('Negative Numbers');
    await collectionEditor.expectNodesInOrder([
      'Positive Numbers',
      'Whole Numbers',
    ]);
  });

  test('should be able to save and publish the collection draft', async function () {
    // Save collection draft.
    await collectionEditor.saveCollectionDraft();

    await collectionEditor.expectCollectionSaveDraftButtonDisabled();
    await collectionEditor.expectCollectionPublishButtonClickable();

    // Publish the collection.
    await collectionEditor.clickOnPublishCollectionButton();

    // Add title, goal, and category.
    await collectionEditor.setCollectionTitle('Test Collection');
    await collectionEditor.setCollectionObjective(
      'End-to-end test for collection'
    );
    await collectionEditor.setCollectionCategory('Algebra');

    await collectionEditor.saveCollectionChanges();

    // Verify "Publish" button is disabled (no unpublished changes).
    await collectionEditor.expectCollectionPublishButtonDisabled();

    // Check community page for the collection.
    await loggedOutUser.navigateToCommunityLibraryOnNavbar();
    await loggedOutUser.expectCollectionToBeVisibleInLibrary('Test Collection');
  });

  test.afterAll(async function () {
    await UserFactory.closeAllBrowsers();
  });
});
