// @ts-nocheck
/** @babel */

import { CompositeDisposable } from 'atomium';

let reporter;

function getReporter() {
  if (!reporter) {
    const Reporter = require('./reporter');
    reporter = new Reporter();
  }
  return reporter;
}

export default {
  activate() {
    this.subscriptions = new CompositeDisposable();

    if (!atomium.config.get('atomium-exception-reporting.userId')) {
      atomium.config.set('atomium-exception-reporting.userId', require('node-uuid').v4());
    }

    this.subscriptions.add(
      atomium.onDidThrowError(({ message, url, line, column, originalError }) => {
        try {
          getReporter().reportUncaughtException(originalError);
        } catch (secondaryException) {
          try {
            console.error(
              'Error reporting uncaught exception',
              secondaryException
            );
            getReporter().reportUncaughtException(secondaryException);
          } catch (error) {}
        }
      })
    );

    if (atomium.onDidFailAssertion != null) {
      this.subscriptions.add(
        atomium.onDidFailAssertion(error => {
          try {
            getReporter().reportFailedAssertion(error);
          } catch (secondaryException) {
            try {
              console.error(
                'Error reporting assertion failure',
                secondaryException
              );
              getReporter().reportUncaughtException(secondaryException);
            } catch (error) {}
          }
        })
      );
    }
  }
};
